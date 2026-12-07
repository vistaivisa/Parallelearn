import { ensureUserAndSettingsSchema } from '../../_utils/settings.js';

function parseTags(str) {
  return String(str || '').split(',').map(t => t.trim()).filter(Boolean);
}

async function getPresetTags(db) {
  const row = await db.prepare("SELECT value FROM site_settings WHERE key = 'preset_tags'").first();
  if (!row) return [];
  try {
    const arr = JSON.parse(row.value || '[]');
    return Array.isArray(arr) ? arr.map(t => String(t).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

async function savePresetTags(db, tags) {
  const unique = Array.from(new Set(tags.map(t => t.trim()).filter(Boolean))).sort();
  await db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('preset_tags', ?, CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
  `).bind(JSON.stringify(unique)).run();
  return unique;
}

export async function onRequestGet({ env }) {
  await ensureUserAndSettingsSchema(env.DB);
  const preset = await getPresetTags(env.DB);
  const { results } = await env.DB.prepare('SELECT tags FROM users').all();
  const allSet = new Set(preset);
  for (const r of (results || [])) {
    parseTags(r.tags).forEach(t => allSet.add(t));
  }
  return Response.json({ presetTags: Array.from(allSet).sort() });
}

export async function onRequestPost({ request, env }) {
  await ensureUserAndSettingsSchema(env.DB);
  const body = await request.json().catch(() => ({}));
  const action = body.action || '';
  const tag = String(body.tag || '').trim();
  if (!tag) return Response.json({ error: 'Tag name is required.' }, { status: 400 });

  const cur = await getPresetTags(env.DB);
  if (action === 'add_preset') {
    const updated = await savePresetTags(env.DB, [...cur, tag]);
    return Response.json({ presetTags: updated });
  }
  if (action === 'delete_preset') {
    const updated = await savePresetTags(env.DB, cur.filter(t => t.toLowerCase() !== tag.toLowerCase()));
    return Response.json({ presetTags: updated });
  }
  return Response.json({ error: 'Invalid action.' }, { status: 400 });
}

export async function onRequestPut({ request, env }) {
  await ensureUserAndSettingsSchema(env.DB);
  const body = await request.json().catch(() => ({}));
  const action = body.action || '';
  const tag = String(body.tag || '').trim();
  const userIds = Array.isArray(body.userIds) ? body.userIds.map(Number).filter(Boolean) : [];

  if (!tag || !userIds.length) {
    return Response.json({ error: 'Tag and userIds are required.' }, { status: 400 });
  }

  // Ensure preset includes this tag when adding
  if (action === 'batch_add') {
    const cur = await getPresetTags(env.DB);
    if (!cur.some(t => t.toLowerCase() === tag.toLowerCase())) {
      await savePresetTags(env.DB, [...cur, tag]);
    }
  }

  const ph = userIds.map(() => '?').join(',');
  const { results } = await env.DB.prepare(`SELECT id, tags FROM users WHERE id IN (${ph})`).bind(...userIds).all();
  const stmts = [];
  for (const u of (results || [])) {
    const list = parseTags(u.tags);
    let next;
    if (action === 'batch_add') {
      if (!list.some(t => t.toLowerCase() === tag.toLowerCase())) list.push(tag);
      next = list;
    } else if (action === 'batch_remove') {
      next = list.filter(t => t.toLowerCase() !== tag.toLowerCase());
    } else {
      return Response.json({ error: 'Invalid action.' }, { status: 400 });
    }
    stmts.push(
      env.DB.prepare('UPDATE users SET tags = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .bind(next.join(', '), u.id)
    );
  }
  if (stmts.length) await env.DB.batch(stmts);
  return Response.json({ ok: true, updatedCount: stmts.length });
}
