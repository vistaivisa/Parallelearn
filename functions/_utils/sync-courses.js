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
    // 默认归属给平台第一个管理员账号
    const owner = await db.prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1').first();
    if (!owner) return;

    const stmts = missing.map(f => {
      const isBetaOnly = /\.beta$/i.test(f.title);
      const cleanTitle = f.title.replace(/\.beta$/i, '');
      const visibility = isBetaOnly ? 'private' : 'public';
      const status = isBetaOnly ? 'testing' : 'published';

      return db.prepare(`
        INSERT INTO contents (author_id, title, description, body_json, visibility, status)
        VALUES (?, ?, '', ?, ?, ?)
      `).bind(
        owner.id,
        cleanTitle,
        JSON.stringify({ course: f.course, path: f.path }),
        visibility,
        status
      );
    });

    await db.batch(stmts);
  }

  hasSynced = true;
}
