import fs from 'node:fs';
import path from 'node:path';

const coursesRoot = path.resolve('public/courses');
const outFile = path.resolve('functions/_generated/course-files.js');

const items = [];

function walk(dirPath, courseFolder, courseLabel, relParts = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, courseFolder, courseLabel, [...relParts, entry.name]);
    } else if (entry.isFile() && /\.html$/i.test(entry.name)) {
      const baseTitle = entry.name.replace(/\.html$/i, '');
      const title = relParts.length > 0 ? `${relParts.join(' / ')} / ${baseTitle}` : baseTitle;
      const webPath = ['/courses', courseFolder, ...relParts, entry.name].join('/');

      items.push({
        course: courseLabel,
        title,
        path: webPath,
      });
    }
  }
}

if (fs.existsSync(coursesRoot)) {
  for (const dirEntry of fs.readdirSync(coursesRoot, { withFileTypes: true })) {
    if (!dirEntry.isDirectory()) continue;

    const folderName = dirEntry.name;
    const courseLabel = folderName.replace(/^([A-Za-z]+)(\d+)$/, '$1 $2');
    walk(path.join(coursesRoot, folderName), folderName, courseLabel);
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(
  outFile,
  `// Auto-generated at build time by scripts/scan-courses.mjs\nexport const COURSE_FILES = ${JSON.stringify(items, null, 2)};\n`,
  'utf8'
);

console.log(`[scan-courses] Found ${items.length} HTML course file(s).`);
