import fs from 'node:fs';
import path from 'node:path';

const coursesRoot = path.resolve('public/courses');
const outFile = path.resolve('functions/_generated/course-files.js');

const items = [];

if (fs.existsSync(coursesRoot)) {
  for (const dirEntry of fs.readdirSync(coursesRoot, { withFileTypes: true })) {
    if (!dirEntry.isDirectory()) continue;

    const folderName = dirEntry.name;
    // 把 CPSC259 自动格式化为 CPSC 259，已有空格则保持不变
    const courseLabel = folderName.replace(/^([A-Za-z]+)(\d+)$/, '$1 $2');
    const dirPath = path.join(coursesRoot, folderName);

    for (const fileEntry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      if (!fileEntry.isFile() || !fileEntry.name.endsWith('.html')) continue;

      items.push({
        course: courseLabel,
        title: fileEntry.name.replace(/\.html$/i, ''),
        path: `/courses/${folderName}/${fileEntry.name}`,
      });
    }
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(
  outFile,
  `// Auto-generated at build time by scripts/scan-courses.mjs\nexport const COURSE_FILES = ${JSON.stringify(items, null, 2)};\n`,
  'utf8'
);

console.log(`[scan-courses] Found ${items.length} HTML course file(s).`);
