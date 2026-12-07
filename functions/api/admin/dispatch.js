import { sendNotificationEmail } from '../../_utils/email.js';
import { ensureUserAndSettingsSchema } from '../../_utils/settings.js';
import { parseContentMeta } from '../../_utils/exams.js';

function escapeHtmlBasic(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function onRequestPost({ request, env, data }) {
  await ensureUserAndSettingsSchema(env.DB);
  const body = await request.json().catch(() => ({}));
  const contentIds = Array.isArray(body.contentIds) ? body.contentIds.map(Number).filter(Boolean) : [];
  const audience = body.audience || 'all'; // 'all' | 'group' | 'selected'
  const groupTag = String(body.groupTag || '').trim().toLowerCase();
  const selectedIds = Array.isArray(body.userIds) ? body.userIds.map(Number).filter(Boolean) : [];
  const releaseAt = body.releaseAt || null;
  const retractAt = body.retractAt || null;
  const examMode = body.examMode === 'single_attempt' ? 'single_attempt' : 'practice';
  const answersReleased = Boolean(body.answersReleased);
  const sendPopup = Boolean(body.sendPopup);
  const sendEmail = Boolean(body.sendEmail);

  if (!contentIds.length) {
    return Response.json({ error: 'Please select at least one assessment.' }, { status: 400 });
  }
  if (releaseAt && retractAt && Date.parse(retractAt) <= Date.parse(releaseAt)) {
    return Response.json({ error: 'Close time must be later than release time.' }, { status: 400 });
  }

  let targetUsers = [];
  if (audience === 'group') {
    if (!groupTag) return Response.json({ error: 'Please select a tag/group.' }, { status: 400 });
    const { results } = await env.DB.prepare('SELECT id, username, email, tags FROM users WHERE is_banned = 0').all();
    targetUsers = (results || []).filter(u =>
      String(u.tags || '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean).includes(groupTag)
    );
  } else if (audience === 'selected') {
    if (!selectedIds.length) return Response.json({ error: 'Please select at least one student.' }, { status: 400 });
    const ph = selectedIds.map(() => '?').join(',');
    const { results } = await env.DB.prepare(`SELECT id, username, email FROM users WHERE id IN (${ph}) AND is_banned = 0`).bind(...selectedIds).all();
    targetUsers = results || [];
  } else {
    const { results } = await env.DB.prepare('SELECT id, username, email FROM users WHERE is_banned = 0').all();
    targetUsers = results || [];
  }

  const nextVisibility = audience === 'all' ? 'public' : 'shared';
  const notifyId = sendPopup ? Date.now().toString(36) : null;
  const items = [];

  for (const cid of contentIds) {
    const row = await env.DB.prepare('SELECT id, title, body_json FROM contents WHERE id = ?').bind(cid).first();
    if (!row) continue;
    const cleanTitle = (row.title || '').split(' / ').pop();
    const meta = parseContentMeta(row.body_json);
    const course = (meta.course || '').trim();
    items.push({ title: cleanTitle, course, label: course ? `[${course}] ${cleanTitle}` : cleanTitle });
    meta.release_at = releaseAt;
    meta.retract_at = retractAt;
    meta.exam_mode = examMode;
    meta.answers_released = answersReleased;
    meta.notify_release = sendPopup;
    if (notifyId) meta.notify_id = notifyId;

    await env.DB.prepare(`
      UPDATE contents
      SET status = 'published', visibility = ?, body_json = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(nextVisibility, JSON.stringify(meta), cid).run();

    if (nextVisibility === 'shared') {
      const stmts = [
        env.DB.prepare('DELETE FROM content_permissions WHERE content_id = ?').bind(cid),
      ];
      for (const u of targetUsers) {
        stmts.push(
          env.DB.prepare('INSERT OR IGNORE INTO content_permissions (content_id, user_id, granted_by) VALUES (?, ?, ?)')
            .bind(cid, u.id, data.user.id)
        );
      }
      await env.DB.batch(stmts);
    }
  }

  let emailCount = 0;
  if (sendEmail && targetUsers.length && items.length) {
    const uniqueCourses = Array.from(new Set(items.map(i => i.course).filter(Boolean)));
    const courseTag = uniqueCourses.length === 1 ? ` (${uniqueCourses[0]})` : '';
    const subj = items.length === 1
      ? `New Assessment Released: ${items[0].label}`
      : `${items.length} New Assessments Released${courseTag}`;
    const windowLines = [
      releaseAt ? `Opens: ${releaseAt}` : '',
      retractAt ? `Closes: ${retractAt}` : '',
    ].filter(Boolean).join('\n');
    const bodyTxt = items.length === 1
      ? `${items[0].course ? `Course: ${items[0].course}\n` : ''}Assessment: ${items[0].title}${windowLines ? `\n${windowLines}` : ''}\n\nA new assessment has been assigned to you on ParallelLearn.`
      : `The following assessments have been assigned to you on ParallelLearn:\n${items.map(i => '• ' + i.label).join('\n')}${windowLines ? `\n\n${windowLines}` : ''}`;
    const html = `
      <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:20px;border:1px solid #dee2e6;border-radius:6px;">
        <h3 style="color:#212529;margin-top:0;">${escapeHtmlBasic(subj)}</h3>
        <p style="white-space:pre-line;color:#334155;">${escapeHtmlBasic(bodyTxt)}</p>
      </div>
    `;
    const res = await Promise.all(
      targetUsers.map(u => u.email ? sendNotificationEmail(env, u.email, `[ParallelLearn] ${subj}`, html) : Promise.resolve(false))
    );
    emailCount = res.filter(Boolean).length;
  }

  return Response.json({
    ok: true,
    dispatchedCount: items.length,
    recipientCount: targetUsers.length,
    emailCount,
  });
}
