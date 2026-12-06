import { apiFetch, renderRoleBadge } from './api.js';

const listEl = document.getElementById('list');
const searchInput = document.getElementById('q');
const footEl = document.getElementById('foot');

let groupedCourses = [];
let currentRole = 'user';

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
      releaseAt: obj.release_at || null,
      retractAt: obj.retract_at || null,
    };
  } catch {
    return { course: 'General', path: '#', releaseAt: null, retractAt: null };
  }
}

function isTopLevelCourseFile(path) {
  if (!path || path === '#') return true;
  const parts = path.replace(/^\/+|\/+$/g, '').split('/');
  if (parts[0].toLowerCase() !== 'courses') return true;
  return parts.length === 3;
}

function fmtTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function getScheduleInfo(releaseAt, retractAt) {
  const now = Date.now();
  const isUpcoming = Boolean(releaseAt && now < Date.parse(releaseAt));
  const isClosed = Boolean(retractAt && now >= Date.parse(retractAt));

  if (isClosed) {
    return { isUpcoming: false, text: `Closed ${fmtTime(retractAt)}` };
  }
  if (isUpcoming && retractAt) {
    return { isUpcoming: true, text: `Opens ${fmtTime(releaseAt)} · Closes ${fmtTime(retractAt)}` };
  }
  if (isUpcoming) {
    return { isUpcoming: true, text: `Opens ${fmtTime(releaseAt)}` };
  }
  if (retractAt) {
    return { isUpcoming: false, text: `Closes ${fmtTime(retractAt)}` };
  }
  return { isUpcoming: false, text: '' };
}

function groupByCourse(contents) {
  const map = new Map();
  for (const item of contents) {
    const { course, path, releaseAt, retractAt } = parseMeta(item.body_json);
    if (!isTopLevelCourseFile(path)) continue;

    if (!map.has(course)) map.set(course, []);
    map.get(course).push({
      id: item.id,
      title: item.title,
      href: encodeURI(path),
      visibility: item.visibility,
      status: item.status,
      releaseAt,
      retractAt,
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
      const sched = getScheduleInfo(item.releaseAt, item.retractAt);

      if (sched.isUpcoming && currentRole === 'user') {
        const span = document.createElement('span');
        span.className = 'text-muted';
        span.textContent = item.title;
        td.append(span);
      } else {
        const a = document.createElement('a');
        a.href = item.href;
        a.textContent = item.title;
        td.append(a);
      }

      if (item.visibility !== 'public') {
        const lock = document.createElement('span');
        lock.textContent = ' 🔒';
        lock.title = item.visibility === 'shared' ? 'Whitelist access only' : 'Private content';
        td.append(lock);
      }
      if (item.status === 'testing') {
        const tag = document.createElement('span');
        tag.className = 'badge badge-testing';
        tag.textContent = 'TESTING';
        td.append(tag);
      }
      if (sched.text) {
        const metaSpan = document.createElement('span');
        metaSpan.className = 'small text-muted ms-2';
        metaSpan.textContent = `(${sched.text})`;
        td.append(metaSpan);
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
    showNote(term ? 'No matching courses or items.' : 'No accessible courses or assessments yet.');
  }
}

async function init() {
  try {
    const { user } = await apiFetch('/api/auth/me');
    currentRole = user.role;
    const navUser = document.getElementById('nav-username');
    const navBadge = document.getElementById('nav-role-badge');
    const navAdmin = document.getElementById('nav-admin-link');
    if (navUser) navUser.textContent = user.username;
    if (navBadge) renderRoleBadge(navBadge, user.role);
    if (navAdmin && user.role === 'admin') navAdmin.classList.remove('d-none');
    if (user.role === 'beta') document.getElementById('beta-banner').classList.remove('d-none');

    const { contents } = await apiFetch('/api/contents');
    groupedCourses = groupByCourse(contents);
    render('');
    footEl.textContent = `Synced ${new Date().toLocaleString('en-US')}`;
  } catch (err) {
    showNote(err.message || 'Failed to load. Please refresh and try again.', 'danger');
  }
}

searchInput.addEventListener('input', () => render(searchInput.value));

const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
  btnLogout.addEventListener('click', async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    location.href = '/index.html';
  });
}

init();
