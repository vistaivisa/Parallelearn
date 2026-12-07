import { ensureUserNotificationsTable } from '../../_utils/exams.js';
import { ensureUserAndSettingsSchema } from '../../_utils/settings.js';
import { sendNotificationEmail, buildNotificationEmailHtml } from '../../_utils/email.js';

export async function onRequestPost({ request, env }) {
  await ensureUserNotificationsTable(env.DB);
  await ensureUserAndSettingsSchema(env.DB);
  const body = await request.json().catch(() => ({}));
  const title = (body.title || '').trim();
  const message = (body.message || '').trim();
  const href = (body.href || '').trim();
  const target = body.target || 'all'; // 'all' | 'group' | 'selected' | 'user' | 'content_audience'
  const userId = Number(body.userId || 0);
  const userIds = Array.isArray(body.userIds) ? body.userIds.map(Number).filter(Boolean) : [];
  const groupTag = (body.groupTag || '').trim().toLowerCase();
  const contentId = Number(body.contentId || 0);
  const sendPopup = body.sendPopup !== false;
  const sendEmail = Boolean(body.sendEmail);
  const isAnnouncement = Boolean(body.isAnnouncement || body.messageType === 'announcement');

  if (!title || !message) {
    return Response.json({ error: 'Title and message are required.' }, { status: 400 });
  }
  if (!sendPopup && !sendEmail) {
    return Response.json({ error: 'Select at least one channel (Popup or Email).' }, { status: 400 });
  }

  let recipients = [];
  if (target === 'selected' && userIds.length) {
    const ph = userIds.map(() => '?').join(',');
    const { results } = await env.DB.prepare(
      `SELECT id, username, email, email_notifications FROM users WHERE id IN (${ph}) AND is_banned = 0`
    ).bind(...userIds).all();
    recipients = results || [];
  } else if (target === 'group' && groupTag) {
    const { results } = await env.DB.prepare('SELECT id, username, email, tags, email_notifications FROM users WHERE is_banned = 0').all();
    recipients = (results || []).filter((u) => {
      const tagList = String(u.tags || '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
      return tagList.includes(groupTag);
    });
  } else if (target === 'user' && userId) {
    const u = await env.DB.prepare('SELECT id, username, email, email_notifications FROM users WHERE id = ? AND is_banned = 0').bind(userId).first();
    if (u) recipients = [u];
  } else if (target === 'content_audience' && contentId) {
    const content = await env.DB.prepare('SELECT visibility FROM contents WHERE id = ?').bind(contentId).first();
    if (content?.visibility === 'shared') {
      const { results } = await env.DB.prepare(`
        SELECT u.id, u.username, u.email, u.email_notifications
        FROM content_permissions cp
        JOIN users u ON u.id = cp.user_id
        WHERE cp.content_id = ? AND u.is_banned = 0
      `).bind(contentId).all();
      recipients = results || [];
    } else if (content?.visibility === 'public') {
      const { results } = await env.DB.prepare('SELECT id, username, email, email_notifications FROM users WHERE is_banned = 0').all();
      recipients = results || [];
    }
  } else {
    const { results } = await env.DB.prepare('SELECT id, username, email, email_notifications FROM users WHERE is_banned = 0').all();
    recipients = results || [];
  }

  let popupCount = 0;
  let emailCount = 0;

  if (sendPopup && recipients.length) {
    const cleanHref = href.replace(/^\/courses\//i, '');
    const stmts = recipients.map((u) =>
      env.DB.prepare(
        'INSERT INTO user_notifications (user_id, content_id, title, message, href) VALUES (?, ?, ?, ?, ?)'
      ).bind(u.id, contentId || null, title, message, cleanHref)
    );
    await env.DB.batch(stmts);
    popupCount = recipients.length;
  }

  if (sendEmail && recipients.length) {
    const origin = new URL(request.url).origin;
    const actionUrl = href
      ? (/^https?:\/\//i.test(href) ? href : (href.startsWith('/') ? href : `/courses/${href.replace(/^\/+/, '')}`))
      : '/dashboard.html';
    const actionLabel = href ? 'You can review the assessment here' : 'You can view your courses here';
    const emailTitle = isAnnouncement ? `[Announcement] ${title}` : title;
    const html = buildNotificationEmailHtml({
      origin,
      title: emailTitle,
      bodyText: message,
      actionUrl,
      actionLabel,
    });
    const results = await Promise.all(
      recipients.map((u) => (u.email && (isAnnouncement || u.email_notifications !== 0))
        ? sendNotificationEmail(env, u.email, `[ParallelLearn] ${emailTitle}`, html)
        : Promise.resolve(false))
    );
    emailCount = results.filter(Boolean).length;
  }

  return Response.json({ ok: true, recipients: recipients.length, popupCount, emailCount });
}
