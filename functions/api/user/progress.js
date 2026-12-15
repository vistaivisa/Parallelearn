const ALLOWED_KEY_RE = /^(parallelLearn:|pl:|pl_|elec201_)/i;
const MAX_KEYS = 300;
const MAX_ITEM_BYTES = 750 * 1024; // Safely under Cloudflare D1 1 MB row limit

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

function hasNonEmptyValues(obj) {
  if (!obj || typeof obj !== 'object') return false;
  return Object.values(obj).some((v) => v !== null && v !== undefined && String(v).trim() !== '');
}

function isArrayQuestionAnswered(q) {
  if (!q || typeof q !== 'object') return false;
  if (q.status && q.status !== 'unanswered') return true;
  if (q.firstAttempt === 'pass' || q.firstAttempt === 'fail') return true;
  if (typeof q.score === 'number' && q.score > 0) return true;
  if (q.draft && String(q.draft).trim() !== '') return true;
  if (q.submittedAnswer !== null && q.submittedAnswer !== undefined && String(q.submittedAnswer).trim() !== '') return true;
  if (q.drawingDataUrl && String(q.drawingDataUrl).length > 30) return true;
  if (q.notes && String(q.notes).trim() !== '') return true;
  return false;
}

function isMapEntryAnswered(e) {
  if (!e || typeof e !== 'object') return false;
  if (typeof e.score === 'number') return true;
  if (e.results) return true;
  if (e.saved || e.revealed) return true;
  if (e.drawingDataUrl && String(e.drawingDataUrl).length > 30) return true;
  if (e.notes && String(e.notes).trim() !== '') return true;
  if (hasNonEmptyValues(e.mcqValues) || hasNonEmptyValues(e.ctrlValues) || hasNonEmptyValues(e.calcValues) || hasNonEmptyValues(e.shortAnswers)) return true;
  if (e.status && e.status !== 'unanswered') return true;
  if (e.selected !== undefined && e.selected !== null && e.selected !== '') return true;
  if (e.answer !== undefined && e.answer !== null && e.answer !== '') return true;
  return false;
}

/**
 * Smart question-level merge:
 * - Never overwrite an answered question with a blank/unanswered one.
 * - If both sides answered the same question, incoming (newer) wins.
 * - Preserves firstAttempt='fail' flag when merging Drill 5-8 records.
 */
function smartMergeProgress(existingRaw, incomingRaw) {
  if (!existingRaw) return incomingRaw;
  if (!incomingRaw) return existingRaw;

  let ext, inc;
  try {
    ext = JSON.parse(existingRaw);
    inc = JSON.parse(incomingRaw);
  } catch {
    return incomingRaw;
  }

  if (!ext || typeof ext !== 'object' || !inc || typeof inc !== 'object') {
    return incomingRaw;
  }

  const merged = { ...inc };

  // 1. Array-based questions (CHEM 233, JAPANESE 101, etc.)
  if (Array.isArray(ext.questions) && Array.isArray(inc.questions) && ext.questions.length === inc.questions.length) {
    merged.questions = inc.questions.map((incQ, i) => {
      const extQ = ext.questions[i];
      const incAns = isArrayQuestionAnswered(incQ);
      const extAns = isArrayQuestionAnswered(extQ);
      if (!incAns && extAns) return extQ;
      if (incAns && extAns && extQ && extQ.firstAttempt === 'fail' && incQ && incQ.firstAttempt !== 'fail') {
        return { ...incQ, firstAttempt: 'fail' };
      }
      return incQ;
    });
    return JSON.stringify(merged);
  }

  // 2. Map-based answers / submissions (CPEN 211, CPSC 259, etc.)
  for (const field of ['answers', 'submissions']) {
    if (ext[field] && typeof ext[field] === 'object' && !Array.isArray(ext[field]) &&
        inc[field] && typeof inc[field] === 'object' && !Array.isArray(inc[field])) {
      const outMap = { ...ext[field] };
      for (const [qid, incEntry] of Object.entries(inc[field])) {
        const extEntry = ext[field][qid];
        const incAns = isMapEntryAnswered(incEntry);
        const extAns = isMapEntryAnswered(extEntry);
        if (!incAns && extAns) {
          outMap[qid] = extEntry;
        } else {
          outMap[qid] = incEntry;
        }
      }
      merged[field] = outMap;
      return JSON.stringify(merged);
    }
  }

  // 3. Flat key-value progress maps (e.g. MechanismDrills / simple trackers)
  const extKeys = Object.keys(ext);
  const incKeys = Object.keys(inc);
  if (extKeys.length > 0 && incKeys.length === 0) {
    return existingRaw;
  }

  return JSON.stringify(merged);
}

export async function onRequestGet({ request, env, data }) {
  try {
    await ensureTable(env.DB);
    const userId = data.user.id;
    const url = new URL(request.url);
    const metaOnly = url.searchParams.get('meta') === '1';
    const since = (url.searchParams.get('since') || '').trim();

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

    const stmt = since
      ? env.DB.prepare(
          'SELECT storage_key, value_text, size_bytes, updated_at FROM user_progress_items WHERE user_id = ? AND updated_at > ? ORDER BY updated_at DESC, storage_key ASC'
        ).bind(userId, since)
      : env.DB.prepare(
          'SELECT storage_key, value_text, size_bytes, updated_at FROM user_progress_items WHERE user_id = ? ORDER BY updated_at DESC, storage_key ASC'
        ).bind(userId);

    const { results } = await stmt.all();

    if (!results.length) {
      return Response.json({
        count: 0,
        totalBytes: 0,
        lastUpdatedAt: since || null,
        items: {},
        meta: [],
      });
    }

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
    return Response.json({ error: `Failed to load cloud progress: ${err.message}` }, { status: 500 });
  }
}

export async function onRequestPost({ request, env, data }) {
  try {
    await ensureTable(env.DB);
    const userId = data.user.id;
    const body = await request.json().catch(() => null);

    if (!body || typeof body.items !== 'object' || Array.isArray(body.items)) {
      return Response.json({ error: 'Invalid progress payload format.' }, { status: 400 });
    }

    const entries = Object.entries(body.items);
    if (entries.length > MAX_KEYS) {
      return Response.json({ error: `At most ${MAX_KEYS} items can be synced per request.` }, { status: 400 });
    }

    const replaceAll = Boolean(body.replaceAll);
    const forceOverwrite = Boolean(body.forceOverwrite);

    // Load existing cloud values for smart non-blank merging
    const existingMap = new Map();
    if (!replaceAll && !forceOverwrite && entries.length > 0) {
      const { results } = await env.DB.prepare(
        'SELECT storage_key, value_text FROM user_progress_items WHERE user_id = ?'
      ).bind(userId).all();
      for (const row of results) {
        existingMap.set(row.storage_key, row.value_text);
      }
    }

    const valid = [];
    const skipped = [];

    for (const [key, val] of entries) {
      if (typeof key !== 'string' || key.length === 0 || key.length > 200 || !ALLOWED_KEY_RE.test(key)) {
        skipped.push({ key, reason: 'unrecognized_key' });
        continue;
      }
      const rawIncoming = typeof val === 'string' ? val : JSON.stringify(val);
      const finalVal = (!replaceAll && !forceOverwrite && existingMap.has(key))
        ? smartMergeProgress(existingMap.get(key), rawIncoming)
        : rawIncoming;

      const sz = byteLength(finalVal);
      if (sz > MAX_ITEM_BYTES) {
        skipped.push({ key, reason: 'exceeds_750kb_limit', size_bytes: sz });
        continue;
      }
      valid.push({ key, val: finalVal, sz });
    }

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

    const maxRow = await env.DB.prepare(
      'SELECT MAX(updated_at) AS ts FROM user_progress_items WHERE user_id = ?'
    ).bind(userId).first();

    const totalBytes = valid.reduce((acc, x) => acc + x.sz, 0);
    return Response.json({
      ok: true,
      savedCount: valid.length,
      skippedCount: skipped.length,
      skipped,
      totalBytes,
      updatedAt: new Date().toISOString(),
      serverUpdatedAt: maxRow?.ts || null,
    });
  } catch (err) {
    return Response.json({ error: `Failed to upload cloud progress: ${err.message}` }, { status: 500 });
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
    return Response.json({ error: `Failed to clear cloud progress: ${err.message}` }, { status: 500 });
  }
}
