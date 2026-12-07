import {
  ensureExamAttemptsTable,
  expireOverdueAttempts,
  findCourseContentByPath,
  parseContentMeta,
  getExamPolicy,
  verifyCourseAccess,
} from '../../_utils/exams.js';

export async function onRequestGet({ request, env, data }) {
  await ensureExamAttemptsTable(env.DB);
  const url = new URL(request.url);
  const rawPath = url.searchParams.get('path') || '';
  const { user } = data;

  const content = await findCourseContentByPath(env.DB, rawPath);
  if (!content) {
    return Response.json({
      user: { id: user.id, username: user.username, full_name: user.full_name || '', email: user.email, role: user.role },
      contentId: null,
      policy: { examMode: 'practice', answersReleased: true, allowPause: false },
      attempt: null,
      serverNowMs: Date.now(),
    });
  }

  const allowed = await verifyCourseAccess(env.DB, user, content);
  if (!allowed) {
    return Response.json({ error: 'Access denied to this assessment.' }, { status: 403 });
  }

  const meta = parseContentMeta(content.body_json);
  const policy = getExamPolicy(meta);

  // Instructor review mode: allow admin to inspect any student's active attempt or historical submission in the exam UI
  const reviewAttemptId = Number(url.searchParams.get('reviewAttemptId') || 0);
  const reviewSubmissionId = Number(url.searchParams.get('reviewSubmissionId') || 0);
  if (user.role === 'admin' && (reviewAttemptId || reviewSubmissionId)) {
    let rev = null;
    if (reviewAttemptId) {
      rev = await env.DB.prepare(`
        SELECT ea.score, ea.max_score, ea.answer_json, ea.started_at_ms, ea.submitted_at_ms, u.username, u.full_name
        FROM exam_attempts ea JOIN users u ON u.id = ea.user_id
        WHERE ea.id = ? AND ea.content_id = ?
      `).bind(reviewAttemptId, content.id).first();
    } else {
      rev = await env.DB.prepare(`
        SELECT s.score, s.max_score, s.answer_json, s.created_at, u.username, u.full_name
        FROM submissions s JOIN users u ON u.id = s.user_id
        WHERE s.id = ? AND s.content_id = ?
      `).bind(reviewSubmissionId, content.id).first();
    }
    if (!rev) {
      return Response.json({ error: 'Review record not found.' }, { status: 404 });
    }
    return Response.json({
      user: { id: user.id, username: user.username, full_name: user.full_name || '', email: user.email, role: user.role },
      contentId: content.id,
      policy: { examMode: 'single_attempt', answersReleased: true, allowPause: false, reviewMode: true },
      retractAt: meta.retract_at || null,
      reviewAttempt: {
        studentName: (rev.full_name || '').trim() || rev.username || 'Student',
        score: rev.score,
        maxScore: rev.max_score,
        answerJson: rev.answer_json || '{}',
        startedAtMs: rev.started_at_ms || null,
        submittedAtMs: rev.submitted_at_ms || null,
        createdAt: rev.created_at || null,
      },
      attempt: null,
      serverNowMs: Date.now(),
    });
  }

  await expireOverdueAttempts(env.DB, { contentId: content.id, userId: user.id });

  const row = await env.DB.prepare(
    'SELECT id, attempt_number, status, started_at_ms, submitted_at_ms, score, max_score FROM exam_attempts WHERE content_id = ? AND user_id = ?'
  ).bind(content.id, user.id).first();

  return Response.json({
    user: { id: user.id, username: user.username, full_name: user.full_name || '', email: user.email, role: user.role },
    contentId: content.id,
    policy,
    retractAt: meta.retract_at || null,
    attempt: row ? {
      status: row.status,
      attemptNumber: row.attempt_number,
      startedAtMs: row.started_at_ms,
      submittedAtMs: row.submitted_at_ms,
      score: row.score,
      maxScore: row.max_score,
    } : null,
    serverNowMs: Date.now(),
  });
}

export async function onRequestPost({ request, env, data }) {
  await ensureExamAttemptsTable(env.DB);
  const { user } = data;
  const body = await request.json().catch(() => ({}));
  const rawPath = body.path || '';
  const action = body.action || '';

  const content = await findCourseContentByPath(env.DB, rawPath);
  if (!content) {
    return Response.json({ error: 'Assessment record not found in database.' }, { status: 404 });
  }

  const allowed = await verifyCourseAccess(env.DB, user, content);
  if (!allowed) {
    return Response.json({ error: 'Access denied to this assessment.' }, { status: 403 });
  }

  const meta = parseContentMeta(content.body_json);
  const policy = getExamPolicy(meta);
  const nowMs = Date.now();

  if (user.role === 'user' && content.author_id !== user.id) {
    if (meta.release_at && nowMs < Date.parse(meta.release_at)) {
      return Response.json({ error: 'This assessment is not open yet.' }, { status: 403 });
    }
    if (meta.retract_at && nowMs >= Date.parse(meta.retract_at)) {
      return Response.json({ error: 'This assessment is now closed.' }, { status: 403 });
    }
  }

  await expireOverdueAttempts(env.DB, { contentId: content.id, userId: user.id });

  const existing = await env.DB.prepare(
    'SELECT * FROM exam_attempts WHERE content_id = ? AND user_id = ?'
  ).bind(content.id, user.id).first();

  if (action === 'autosave') {
    if (!existing || existing.status !== 'in_progress') {
      return Response.json({ ok: false, status: existing?.status || 'not_started' });
    }
    const score = Number(body.score || 0);
    const maxScore = Number(body.maxScore || 100);
    const answerJson = typeof body.answerJson === 'string' ? body.answerJson : JSON.stringify(body.answerJson || {});
    await env.DB.prepare(`
      UPDATE exam_attempts
      SET score = ?, max_score = ?, answer_json = ?, updated_at = CURRENT_TIMESTAMP
      WHERE content_id = ? AND user_id = ? AND status = 'in_progress'
    `).bind(score, maxScore, answerJson, content.id, user.id).run();
    return Response.json({ ok: true });
  }

  if (action === 'start') {
    if (existing && existing.status === 'submitted') {
      if (policy.examMode === 'single_attempt') {
        return Response.json(
          { error: 'You have already submitted this exam. Only an instructor/admin can reset your attempt.' },
          { status: 403 }
        );
      }
      // Practice mode: allow starting a fresh attempt
      const nextNum = (existing.attempt_number || 1) + 1;
      await env.DB.prepare(`
        UPDATE exam_attempts
        SET attempt_number = ?, status = 'in_progress', started_at_ms = ?, submitted_at_ms = NULL,
            score = 0, answer_json = '{}', updated_at = CURRENT_TIMESTAMP
        WHERE content_id = ? AND user_id = ?
      `).bind(nextNum, nowMs, content.id, user.id).run();

      return Response.json({
        ok: true,
        policy,
        attempt: { status: 'in_progress', attemptNumber: nextNum, startedAtMs: nowMs, submittedAtMs: null, score: 0, maxScore: existing.max_score || 100 },
        serverNowMs: nowMs,
      });
    }

    if (existing && existing.status === 'in_progress') {
      // Never reset started_at_ms while in progress (no pausing / no timer reset)
      return Response.json({
        ok: true,
        policy,
        attempt: {
          status: 'in_progress',
          attemptNumber: existing.attempt_number,
          startedAtMs: existing.started_at_ms,
          submittedAtMs: null,
          score: existing.score,
          maxScore: existing.max_score,
        },
        serverNowMs: nowMs,
      });
    }

    await env.DB.prepare(`
      INSERT INTO exam_attempts (content_id, user_id, attempt_number, status, started_at_ms)
      VALUES (?, ?, 1, 'in_progress', ?)
    `).bind(content.id, user.id, nowMs).run();

    return Response.json({
      ok: true,
      policy,
      attempt: { status: 'in_progress', attemptNumber: 1, startedAtMs: nowMs, submittedAtMs: null, score: 0, maxScore: 100 },
      serverNowMs: nowMs,
    });
  }

  if (action === 'submit') {
    const score = Number(body.score || 0);
    const maxScore = Number(body.maxScore || 100);
    const answerJson = typeof body.answerJson === 'string' ? body.answerJson : JSON.stringify(body.answerJson || {});

    if (existing && existing.status === 'submitted' && policy.examMode === 'single_attempt') {
      return Response.json({ error: 'Exam already submitted.' }, { status: 403 });
    }

    if (!existing) {
      await env.DB.prepare(`
        INSERT INTO exam_attempts (content_id, user_id, attempt_number, status, started_at_ms, submitted_at_ms, score, max_score, answer_json)
        VALUES (?, ?, 1, 'submitted', ?, ?, ?, ?, ?)
      `).bind(content.id, user.id, nowMs, nowMs, score, maxScore, answerJson).run();
    } else {
      await env.DB.prepare(`
        UPDATE exam_attempts
        SET status = 'submitted', submitted_at_ms = ?, score = ?, max_score = ?, answer_json = ?, updated_at = CURRENT_TIMESTAMP
        WHERE content_id = ? AND user_id = ?
      `).bind(nowMs, score, maxScore, answerJson, content.id, user.id).run();
    }

    await env.DB.prepare(`
      INSERT INTO submissions (content_id, user_id, answer_json, score, max_score, status)
      VALUES (?, ?, ?, ?, ?, 'graded')
    `).bind(content.id, user.id, answerJson, score, maxScore).run();

    return Response.json({
      ok: true,
      policy,
      attempt: {
        status: 'submitted',
        attemptNumber: existing?.attempt_number || 1,
        startedAtMs: existing?.started_at_ms || nowMs,
        submittedAtMs: nowMs,
        score,
        maxScore,
      },
      serverNowMs: nowMs,
    });
  }

  if (action === 'reset_practice') {
    if (policy.examMode === 'single_attempt') {
      return Response.json({ error: 'Reset is disabled in Single Attempt mode.' }, { status: 403 });
    }
    await env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ? AND user_id = ?')
      .bind(content.id, user.id).run();
    return Response.json({ ok: true, policy, attempt: null, serverNowMs: nowMs });
  }

  return Response.json({ error: 'Invalid action.' }, { status: 400 });
}
