import { COURSE_FILES } from '../_generated/course-files.js';

let hasSynced = false;

export async function syncCoursesToDB(db) {
  if (hasSynced || !COURSE_FILES.length) return;

  const { results } = await db
    .prepare(`SELECT json_extract(body_json, '$.path') AS path FROM contents`)
    .all();

  const existingPaths = new Set(results.map(r => r.path));
  const missing = COURSE_FILES.filter(f => !existingPaths.has(f.path));

  if (missing.length > 0) {
    const owner = await db.prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1').first();
    if (!owner) return;

    const stmts = missing.map(f =>
      db.prepare(`
        INSERT INTO contents (author_id, title, description, body_json, visibility, status)
        SELECT ?, ?, '', ?, 'private', 'draft'
        WHERE NOT EXISTS (
          SELECT 1 FROM contents WHERE json_extract(body_json, '$.path') = ?
        )
      `).bind(
        owner.id,
        f.title,
        JSON.stringify({ course: f.course, path: f.path }),
        f.path
      )
    );

    await db.batch(stmts);
  }

  // Clean up any duplicate rows created by concurrent cold-start syncs
  await db.prepare(`
    DELETE FROM contents
    WHERE json_extract(body_json, '$.path') IS NOT NULL
      AND id NOT IN (
        SELECT id FROM (
          SELECT id,
                 ROW_NUMBER() OVER (
                   PARTITION BY json_extract(body_json, '$.path')
                   ORDER BY CASE status WHEN 'published' THEN 0 WHEN 'testing' THEN 1 ELSE 2 END, id ASC
                 ) AS rn
          FROM contents
          WHERE json_extract(body_json, '$.path') IS NOT NULL
        )
        WHERE rn = 1
      )
  `).run();

  hasSynced = true;
}
