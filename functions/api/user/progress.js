const ALLOWED_KEY_RE = /^(parallelLearn:|pl:|pl_)/i;
const MAX_KEYS = 300;
const MAX_ITEM_BYTES = 750 * 1024; // Stay safely under D1 1 MB row limit

let tableReady = false;

async function ensureTable(db) {
  if (tableReady) return;
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS user_progress_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      storage_key TEXT NOT NULL,
      value_text TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, storage_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(
    'CREATE INDEX IF NOT EXISTS idx_upi_user ON user_progress_items(user_id)'
  ).run();
  tableReady = true;
}

function byteLength(str) {
  return new TextEncoder().encode(str).length;
}

export async function onRequestGet({ request, env, data }) {
  try {
    await ensureTable(env.DB);
    const userId = data.user.id;
    const url = new URL(request.url);
    const metaOnly = url.searchParams.get('meta') === '1';

    if (metaOnly) {
      const { results } = await env.DB.prepare(
        'SELECT storage_key, size_bytes, updated_at FROM user_progress_items WHERE user_id = ? ORDER BY updated_at DESC, storage_key ASC'
      ).bind(userId).all();

      const totalBytes = results.reduce((acc, r) => acc + (Number(r.size_bytes) || 0), 0);
      const lastUpdatedAt = results.length ? results[0].updated_at : null;
      return Response.json({
        count: results.length,
        totalBytes,
        lastUpdatedAt,
        meta: results,
      });
    }

    const { results } = await env.DB.prepare(
      'SELECT storage_key, value_text, size_bytes, updated_at FROM user_progress_items WHERE user_id = ? ORDER BY updated_at DESC, storage_key ASC'
    ).bind(userId).all();

    const items = {};
    const meta = [];
    let totalBytes = 0;

    for (const row of results) {
      items[row.storage_key] = row.value_text;
      const sz = Number(row.size_bytes) || byteLength(row.value_text || '');
      totalBytes += sz;
      meta.push({
        storage_key: row.storage_key,
        size_bytes: sz,
        updated_at: row.updated_at,
      });
    }

    return Response.json({
      count: results.length,
      totalBytes,
      lastUpdatedAt: results.length ? results[0].updated_at : null,
      items,
      meta,
    });
  } catch (err) {
    return Response.json({ error: `读取云端进度失败: ${err.message}` }, { status: 500 });
  }
}

export async function onRequestPost({ request, env, data }) {
  try {
    await ensureTable(env.DB);
    const userId = data.user.id;
    const body = await request.json().catch(() => null);

    if (!body || typeof body.items !== 'object' || Array.isArray(body.items)) {
      return Response.json({ error: '无效的进度数据格式' }, { status: 400 });
    }

    const entries = Object.entries(body.items);
    if (entries.length > MAX_KEYS) {
      return Response.json({ error: `单次最多同步 ${MAX_KEYS} 条记录` }, { status: 400 });
    }

    const valid = [];
    const skipped = [];

    for (const [key, val] of entries) {
      if (typeof key !== 'string' || key.length === 0 || key.length > 200 || !ALLOWED_KEY_RE.test(key)) {
        skipped.push({ key, reason: 'unrecognized_key' });
        continue;
      }
      const strVal = typeof val === 'string' ? val : JSON.stringify(val);
      const sz = byteLength(strVal);
      if (sz > MAX_ITEM_BYTES) {
        skipped.push({ key, reason: 'exceeds_750kb_limit', size_bytes: sz });
        continue;
      }
      valid.push({ key, val: strVal, sz });
    }

    const replaceAll = Boolean(body.replaceAll);
    if (replaceAll) {
      await env.DB.prepare('DELETE FROM user_progress_items WHERE user_id = ?')
        .bind(userId)
        .run();
    }

    const CHUNK = 20;
    for (let i = 0; i < valid.length; i += CHUNK) {
      const slice = valid.slice(i, i + CHUNK);
      const stmts = slice.map((item) =>
        env.DB.prepare(`
          INSERT INTO user_progress_items (user_id, storage_key, value_text, size_bytes, updated_at)
          VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(user_id, storage_key) DO UPDATE SET
            value_text = excluded.value_text,
            size_bytes = excluded.size_bytes,
            updated_at = CURRENT_TIMESTAMP
        `).bind(userId, item.key, item.val, item.sz)
      );
      await env.DB.batch(stmts);
    }

    const totalBytes = valid.reduce((acc, x) => acc + x.sz, 0);
    return Response.json({
      ok: true,
      savedCount: valid.length,
      skippedCount: skipped.length,
      skipped,
      totalBytes,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return Response.json({ error: `上传云端进度失败: ${err.message}` }, { status: 500 });
  }
}

export async function onRequestDelete({ request, env, data }) {
  try {
    await ensureTable(env.DB);
    const userId = data.user.id;
    const url = new URL(request.url);
    const singleKey = url.searchParams.get('key');

    if (singleKey) {
      await env.DB.prepare(
        'DELETE FROM user_progress_items WHERE user_id = ? AND storage_key = ?'
      ).bind(userId, singleKey).run();
      return Response.json({ ok: true, deletedKey: singleKey });
    }

    await env.DB.prepare(
      'DELETE FROM user_progress_items WHERE user_id = ?'
    ).bind(userId).run();

    return Response.json({ ok: true, clearedAll: true });
  } catch (err) {
    return Response.json({ error: `清除云端进度失败: ${err.message}` }, { status: 500 });
  }
}
