import { ensureExamAttemptsTable, expireOverdueAttempts } from '../../_utils/exams.js';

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
  const body = await request.json().catch(() => ({}));
  const action = body.action || '';
  const contentId = Number(body.contentId || 0);
  const userId = Number(body.userId || 0);

  if (!contentId) {
    return Response.json({ error: 'Missing contentId' }, { status: 400 });
  }

  if (action === 'reset_user') {
    if (!userId) return Response.json({ error: 'Missing userId' }, { status: 400 });
    await env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ? AND user_id = ?')
      .bind(contentId, userId).run();
    return Response.json({ ok: true, message: 'Student attempt reset.' });
  }

  if (action === 'reset_all') {
    await env.DB.prepare('DELETE FROM exam_attempts WHERE content_id = ?')
      .bind(contentId).run();
    return Response.json({ ok: true, message: 'All attempts reset for this assessment.' });
  }

  return Response.json({ error: 'Invalid action' }, { status: 400 });
}
