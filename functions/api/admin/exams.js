import { ensureExamAttemptsTable, ensureUserNotificationsTable, expireOverdueAttempts, parseContentMeta } from '../../_utils/exams.js';
import { ensureUserAndSettingsSchema } from '../../_utils/settings.js';
import { sendNotificationEmail, buildNotificationEmailHtml } from '../../_utils/email.js';

export async function onRequestGet({ request, env }) {
  await ensureExamAttemptsTable(env.DB);
  const url = new URL(request.url);
  const contentId = Number(url.searchParams.get('contentId') || 0);
  if (!contentId) {
    return Response.json({ error: 'Missing contentId' }, { status: 400 });
  }

  await expireOverdueAttempts(env.DB, { contentId });

  const { results: activeAttempts } = await env.DB.prepare(`
    SELECT ea.id, ea.content_id, ea.user_id, ea.attempt_number, ea.status,
           ea.started_at_ms, ea.submitted_at_ms, ea.score, ea.max_score, ea.answer_json, ea.updated_at,
           u.username, u.full_name, u.email, u.role
    FROM exam_attempts ea
    JOIN users u ON u.id = ea.user_id
    WHERE ea.content_id = ?
    ORDER BY ea.updated_at DESC
  `).bind(contentId).all();

  const { results: historySubmissions } = await env.DB.prepare(`
    SELECT s.id, s.content_id, s.user_id, s.score, s.max_score, s.status, s.answer_json, s.created_at,
           u.username, u.full_name, u.email
    FROM submissions s
    JOIN users u ON u.id = s.user_id
    WHERE s.content_id = ?
    ORDER BY s.id DESC
    LIMIT 100
  `).bind(contentId).all();

  return Response.json({
    attempts: activeAttempts || [],
    history: historySubmissions || [],
  });
}

export async function onRequestPost({ request, env }) {
  await ensureExamAttemptsTable(env.DB);
  await ensureUserNotificationsTable(env.DB);
  const body = await request.json().catch(() => ({}));
  const action = body.action || '';
  const contentId = Number(body.contentId || 0);
  const userId = Number(body.userId || 0);

  if (!contentId) {
    return Response.json({ error: 'Missing contentId' }, { status: 400 });
  }

  const contentRow = await env.DB.prepare('SELECT title, body_json FROM contents WHERE id = ?').bind(contentId).first();
  const meta = parseContentMeta(contentRow?.body_json);
  const rawTitle = (contentRow?.title || `Assessment #${contentId}`).split(' / ').pop();
  const cleanTitle = meta.course ? `[${meta.course}] ${rawTitle}` : rawTitle;
  const relHref = meta.path ? encodeURI(String(meta.path).replace(/^\/courses\//i, '')) : '';

  const sendPopup = body.sendPopup !== false;
  const sendEmail = body.sendEmail !== false;

  if (action === 'delete_attempt') {
    const attemptId = Number(body.attemptId || 0);
    if (!attemptId) return Response.json({ error: 'Missing attemptId' }, { status: 400 });
    await env.DB.prepare('DELETE FROM exam_attempts WHERE id = ? AND content_id = ?').bind(attemptId, contentId).run();
    return Response.json({ ok: true, message: 'Active attempt deleted.' });
  }

  if (action === 'delete_submission') {
    const submissionId = Number(body.submissionId || 0);
    if (!submissionId) return Response.json({ error: 'Missing submissionId' }, { status: 400 });
    await env.DB.prepare('DELETE FROM submissions WHERE id = ? AND content_id = ?').bind(submissionId, contentId).run();
    return Response.json({ ok: true, message: 'Submission record deleted.' });
  }

  if (action === 'reset_user') {
    if (!userId) return Response.json({ error: 'Missing userId' }, { status: 400 });
    await ensureUserAndSettingsSchema(env.DB);
    const stu = await env.DB.prepare('SELECT email, username, email_notifications FROM users WHERE id = ?').bind(userId).first();
    const curAtt = await env.DB.prepare(
      'SELECT * FROM exam_attempts WHERE content_id = ? AND user_id = ?'
    ).bind(contentId, userId).first();

    const stmts = [];
    // Preserve un-submitted or timed-out attempt into submissions history before resetting active lock
    if (curAtt && (curAtt.status !== 'submitted' || (curAtt.answer_json && curAtt.answer_json !== '{}'))) {
      if (curAtt.status !== 'submitted') {
        stmts.push(
          env.DB.prepare(
            'INSERT INTO submissions (content_id, user_id, answer_json, score, max_score, status) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(contentId, userId, curAtt.answer_json || '{}', curAtt.score || 0, curAtt.max_score || 100, 'graded')
        );
      }
    }
    stmts.push(
      env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ? AND user_id = ?').bind(contentId, userId)
    );
    if (sendPopup) {
      stmts.push(
        env.DB.prepare(
          'INSERT INTO user_notifications (user_id, content_id, title, message, href) VALUES (?, ?, ?, ?, ?)'
        ).bind(
          userId,
          contentId,
          'Exam Attempt Reset',
          `Your attempt for "${cleanTitle}" has been reset by your instructor. You can now retake it.`,
          relHref
        )
      );
    }
    await env.DB.batch(stmts);
    if (sendEmail && stu?.email && stu.email_notifications !== 0) {
      const origin = new URL(request.url).origin;
      const html = buildNotificationEmailHtml({
        origin,
        title: `Exam Attempt Reset — ${cleanTitle}`,
        bodyText: `Hi ${stu.username || 'Student'},\n\nYour attempt for ${cleanTitle} has been reset by your instructor. You can now sign in and retake it.`,
        actionUrl: relHref ? `/courses/${relHref}` : '/dashboard.html',
        actionLabel: 'You can review the assessment here',
      });
      await sendNotificationEmail(
        env,
        stu.email,
        `[ParallelLearn] Exam Attempt Reset — ${cleanTitle}`,
        html
      );
    }
    return Response.json({ ok: true, message: 'Student attempt reset.' });
  }

  if (action === 'reset_all') {
    await ensureUserAndSettingsSchema(env.DB);
    const { results: affected } = await env.DB.prepare(
      'SELECT DISTINCT ea.user_id, ea.status, ea.answer_json, ea.score, ea.max_score, u.email, u.username, u.email_notifications FROM exam_attempts ea JOIN users u ON u.id = ea.user_id WHERE ea.content_id = ?'
    ).bind(contentId).all();

    const stmts = [];
    for (const row of (affected || [])) {
      if (row.status !== 'submitted') {
        stmts.push(
          env.DB.prepare(
            'INSERT INTO submissions (content_id, user_id, answer_json, score, max_score, status) VALUES (?, ?, ?, ?, ?, ?)'
          ).bind(contentId, row.user_id, row.answer_json || '{}', row.score || 0, row.max_score || 100, 'graded')
        );
      }
    }
    stmts.push(
      env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ?').bind(contentId)
    );
    if (sendPopup) {
      for (const row of (affected || [])) {
        stmts.push(
          env.DB.prepare(
            'INSERT INTO user_notifications (user_id, content_id, title, message, href) VALUES (?, ?, ?, ?, ?)'
          ).bind(
            row.user_id,
            contentId,
            'Exam Attempt Reset',
            `Your attempt for "${cleanTitle}" has been reset by your instructor. You can now retake it.`,
            relHref
          )
        );
      }
    }
    await env.DB.batch(stmts);
    if (sendEmail) {
      const origin = new URL(request.url).origin;
      await Promise.all(
        (affected || []).map((row) => (row.email && row.email_notifications !== 0)
          ? sendNotificationEmail(
              env,
              row.email,
              `[ParallelLearn] Exam Attempt Reset — ${cleanTitle}`,
              buildNotificationEmailHtml({
                origin,
                title: `Exam Attempt Reset — ${cleanTitle}`,
                bodyText: `Hi ${row.username || 'Student'},\n\nYour attempt for ${cleanTitle} has been reset by your instructor. You can now sign in and retake it.`,
                actionUrl: relHref ? `/courses/${relHref}` : '/dashboard.html',
                actionLabel: 'You can review the assessment here',
              })
            )
          : Promise.resolve(false))
      );
    }
    return Response.json({ ok: true, message: 'All attempts reset.' });
  }

  return Response.json({ error: 'Invalid action' }, { status: 400 });
}
