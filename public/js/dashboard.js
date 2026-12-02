import { apiFetch, renderRoleBadge } from './api.js';

const listEl = document.getElementById('list');
const searchInput = document.getElementById('q');
const footEl = document.getElementById('foot');

let groupedCourses = [];

function showNote(text, kind = 'info') {
  listEl.replaceChildren();
  const d = document.createElement('div');
  d.className = `alert alert-${kind}`;
  d.textContent = text;
  listEl.append(d);
}

function parseMeta(bodyJson) {
  try {
    const obj = JSON.parse(bodyJson || '{}');
    return {
      course: obj.course || 'General',
      path: obj.path || '#',
    };
  } catch {
    return { course: 'General', path: '#' };
  }
}

// 仅在主导航页显示课程根目录下的顶层文件 (/courses/课程名/文件名.html)
function isTopLevelCourseFile(path) {
  if (!path || path === '#') return true;
  const parts = path.replace(/^\/+|\/+$/g, '').split('/');
  if (parts[0].toLowerCase() !== 'courses') return true;
  return parts.length === 3;
}

function groupByCourse(contents) {
  const map = new Map();
  for (const item of contents) {
    const { course, path } = parseMeta(item.body_json);
    if (!isTopLevelCourseFile(path)) continue;

    if (!map.has(course)) map.set(course, []);
    map.get(course).push({
      id: item.id,
      title: item.title,
      href: encodeURI(path),
      visibility: item.visibility,
      status: item.status,
    });
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, items]) => ({ label, items }));
}

function render(filter = '') {
  const term = filter.trim().toLowerCase();
  listEl.replaceChildren();
  let shown = 0;

  for (const course of groupedCourses) {
    const courseHit = course.label.toLowerCase().includes(term);
    const items = courseHit
      ? course.items
      : course.items.filter(i => i.title.toLowerCase().includes(term));

    if (!items.length) continue;
    shown++;

    const card = document.createElement('div');
    card.className = 'card';

    const header = document.createElement('div');
    header.className = 'card-header';
    const h2 = document.createElement('h2');
    h2.textContent = course.label;
    const count = document.createElement('span');
    count.className = 'item-count';
    count.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
    header.append(h2, count);

    const wrap = document.createElement('div');
    wrap.className = 'table-responsive';
    const table = document.createElement('table');
    table.className = 'table table-sm table-hover table-striped';
    table.setAttribute('aria-label', course.label);
    const tbody = document.createElement('tbody');

    for (const item of items) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');

      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.title;
      td.append(a);

      if (item.visibility !== 'public') {
        const lock = document.createElement('span');
        lock.textContent = ' 🔒';
        lock.title = item.visibility === 'shared' ? '白名单授权可见' : '私有内容';
        td.append(lock);
      }
      if (item.status === 'testing') {
        const tag = document.createElement('span');
        tag.className = 'badge badge-testing';
        tag.textContent = 'TESTING';
        td.append(tag);
      }

      tr.append(td);
      tbody.append(tr);
    }

    table.append(tbody);
    wrap.append(table);
    card.append(header, wrap);
    listEl.append(card);
  }

  if (!shown) {
    showNote(term ? 'No matching courses or items.' : '暂无可访问的课程或题库。');
  }
}

async function init() {
  try {
    const { user } = await apiFetch('/api/auth/me');
    document.getElementById('nav-username').textContent = user.username;
    renderRoleBadge(document.getElementById('nav-role-badge'), user.role);

    if (user.role === 'admin') document.getElementById('nav-admin-link').classList.remove('d-none');
    if (user.role === 'beta') document.getElementById('beta-banner').classList.remove('d-none');

    const { contents } = await apiFetch('/api/contents');
    groupedCourses = groupByCourse(contents);
    render('');
    footEl.textContent = `Synced ${new Date().toLocaleString('en-US')}`;
  } catch (err) {
    showNote(err.message || '加载失败，请刷新重试', 'danger');
  }
}

searchInput.addEventListener('input', () => render(searchInput.value));

document.getElementById('btn-logout').addEventListener('click', async () => {
  await apiFetch('/api/auth/logout', { method: 'POST' });
  location.href = '/index.html';
});

init();
