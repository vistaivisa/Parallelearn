import { ensureExamAttemptsTable, ensureUserNotificationsTable, expireOverdueAttempts, parseContentMeta } from '../../_utils/exams.js';
import { sendNotificationEmail } from '../../_utils/email.js';

export async function onRequestGet({ request, env }) {
  await ensureExamAttemptsTable(env.DB);
  const url = new URL(request.url);
  const contentId = Number(url.searchParams.get('contentId') || 0);
  if (!contentId) {
    return Response.json({ error: 'Missing contentId' }, { status: 400 });
  }

  await expireOverdueAttempts(env.DB, { contentId });

  const { results } = await env.DB.prepare(`
    SELECT ea.id, ea.content_id, ea.user_id, ea.attempt_number, ea.status,
           ea.started_at_ms, ea.submitted_at_ms, ea.score, ea.max_score, ea.answer_json, ea.updated_at,
           u.username, u.email, u.role
    FROM exam_attempts ea
    JOIN users u ON u.id = ea.user_id
    WHERE ea.content_id = ?
    ORDER BY ea.updated_at DESC
  `).bind(contentId).all();

  return Response.json({ attempts: results || [] });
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
  const cleanTitle = (contentRow?.title || `Assessment #${contentId}`).split(' / ').pop();
  const relHref = meta.path ? encodeURI(String(meta.path).replace(/^\/courses\//i, '')) : '';

  const sendPopup = body.sendPopup !== false;
  const sendEmail = body.sendEmail !== false;

  if (action === 'reset_user') {
    if (!userId) return Response.json({ error: 'Missing userId' }, { status: 400 });
    const stu = await env.DB.prepare('SELECT email, username FROM users WHERE id = ?').bind(userId).first();
    const stmts = [
      env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ? AND user_id = ?').bind(contentId, userId),
    ];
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
    if (sendEmail && stu?.email) {
      await sendNotificationEmail(
        env,
        stu.email,
        `[ParallelLearn] Exam Attempt Reset — ${cleanTitle}`,
        `<p>Hi ${stu.username || 'Student'},</p><p>Your attempt for <strong>${cleanTitle}</strong> has been reset by your instructor. You can now sign in and retake it.</p>`
      );
    }
    return Response.json({ ok: true, message: 'Student attempt reset.' });
  }

  if (action === 'reset_all') {
    const { results: affected } = await env.DB.prepare(
      'SELECT DISTINCT ea.user_id, u.email, u.username FROM exam_attempts ea JOIN users u ON u.id = ea.user_id WHERE ea.content_id = ?'
    ).bind(contentId).all();

    const stmts = [
      env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ?').bind(contentId),
    ];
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
      await Promise.all(
        (affected || []).map((row) => row.email
          ? sendNotificationEmail(
              env,
              row.email,
              `[ParallelLearn] Exam Attempt Reset — ${cleanTitle}`,
              `<p>Hi ${row.username || 'Student'},</p><p>Your attempt for <strong>${cleanTitle}</strong> has been reset by your instructor. You can now sign in and retake it.</p>`
            )
          : Promise.resolve(false))
      );
    }
    return Response.json({ ok: true, message: 'All attempts reset.' });
  }

  return Response.json({ error: 'Invalid action' }, { status: 400 });
}
