import { apiFetch, escapeHtml } from './api.js';

const contentsMap = new Map();
let scheduleModal = null;

function parseMeta(bodyJson) {
  try {
    return JSON.parse(bodyJson || '{}');
  } catch {
    return {};
  }
}

function toLocalInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatShortTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
}

function renderScheduleBadge(c, meta) {
  if (c.status !== 'published') return '';
  const now = Date.now();
  const rel = meta.release_at ? Date.parse(meta.release_at) : null;
  const ret = meta.retract_at ? Date.parse(meta.retract_at) : null;

  if (rel && now < rel) {
    const endHint = ret ? ` ~ ${formatShortTime(meta.retract_at)}` : '';
    return `<div class="mt-1"><span class="badge bg-info text-dark">待发卷 · ${formatShortTime(meta.release_at)}${endHint}</span></div>`;
  }
  if (ret && now >= ret) {
    return `<div class="mt-1"><span class="badge bg-secondary">已自动收卷 · ${formatShortTime(meta.retract_at)}</span></div>`;
  }
  if (ret) {
    return `<div class="mt-1"><span class="badge bg-success">进行中 · ${formatShortTime(meta.retract_at)} 自动收卷</span></div>`;
  }
  return `<div class="mt-1"><span class="badge bg-success">进行中 · 手动收卷</span></div>`;
}

function ensureScheduleModal() {
  if (document.getElementById('scheduleModal')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal fade" id="scheduleModal" tabindex="-1">
      <div class="modal-dialog">
        <form id="schedule-form" class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">收发卷设置：<span id="sched-title" class="fw-normal text-muted"></span></h6>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <input type="hidden" id="sched-cid" />

            <div class="mb-3">
              <label class="form-label small fw-semibold">发卷时间</label>
              <div class="d-flex gap-3 mb-2">
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="releaseMode" id="rel-now" value="now" checked>
                  <label class="form-check-label small" for="rel-now">立即发卷</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="releaseMode" id="rel-sched" value="scheduled">
                  <label class="form-check-label small" for="rel-sched">定时发卷</label>
                </div>
              </div>
              <input type="datetime-local" id="sched-release-at" class="form-control form-control-sm d-none" />
            </div>

            <div class="mb-2">
              <label class="form-label small fw-semibold">收卷时间</label>
              <div class="d-flex gap-3 mb-2">
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="retractMode" id="ret-manual" value="manual" checked>
                  <label class="form-check-label small" for="ret-manual">手动收卷</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="retractMode" id="ret-sched" value="scheduled">
                  <label class="form-check-label small" for="ret-sched">定时收卷</label>
                </div>
              </div>
              <input type="datetime-local" id="sched-retract-at" class="form-control form-control-sm d-none" />
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-light btn-sm" data-bs-dismiss="modal">取消</button>
            <button type="submit" class="btn btn-primary btn-sm">保存并生效</button>
          </div>
        </form>
      </div>
    </div>
  `);

  const relInput = document.getElementById('sched-release-at');
  const retInput = document.getElementById('sched-retract-at');

  document.querySelectorAll('input[name="releaseMode"]').forEach(el => {
    el.addEventListener('change', () => {
      const isSched = document.getElementById('rel-sched').checked;
      relInput.classList.toggle('d-none', !isSched);
      relInput.required = isSched;
    });
  });

  document.querySelectorAll('input[name="retractMode"]').forEach(el => {
    el.addEventListener('change', () => {
      const isSched = document.getElementById('ret-sched').checked;
      retInput.classList.toggle('d-none', !isSched);
      retInput.required = isSched;
    });
  });

  document.getElementById('schedule-form').addEventListener('submit', async e => {
    e.preventDefault();
    const cid = Number(document.getElementById('sched-cid').value);
    const item = contentsMap.get(cid);
    if (!item) return;

    const releaseAt = document.getElementById('rel-sched').checked
      ? new Date(relInput.value).toISOString()
      : null;
    const retractAt = document.getElementById('ret-sched').checked
      ? new Date(retInput.value).toISOString()
      : null;

    if (releaseAt && retractAt && Date.parse(retractAt) <= Date.parse(releaseAt)) {
      alert('收卷时间必须晚于发卷时间');
      return;
    }

    const meta = parseMeta(item.body_json);
    meta.release_at = releaseAt;
    meta.retract_at = retractAt;

    // 如果当前是私有，默认切为公开；如果已是白名单(shared)，保留白名单
    const nextVisibility = item.visibility === 'private' ? 'public' : item.visibility;

    try {
      await apiFetch(`/api/contents/${cid}`, {
        method: 'PUT',
        body: {
          status: 'published',
          visibility: nextVisibility,
          body_json: JSON.stringify(meta),
        },
      });
      scheduleModal.hide();
      await loadContents();
    } catch (err) {
      alert(err.message);
    }
  });

  scheduleModal = new bootstrap.Modal(document.getElementById('scheduleModal'));
}

function openScheduleModal(cid) {
  const item = contentsMap.get(Number(cid));
  if (!item) return;
  ensureScheduleModal();

  const meta = parseMeta(item.body_json);
  document.getElementById('sched-cid').value = item.id;
  document.getElementById('sched-title').textContent = item.title;

  const relInput = document.getElementById('sched-release-at');
  const retInput = document.getElementById('sched-retract-at');

  if (meta.release_at) {
    document.getElementById('rel-sched').checked = true;
    relInput.value = toLocalInputValue(meta.release_at);
    relInput.classList.remove('d-none');
    relInput.required = true;
  } else {
    document.getElementById('rel-now').checked = true;
    relInput.value = '';
    relInput.classList.add('d-none');
    relInput.required = false;
  }

  if (meta.retract_at) {
    document.getElementById('ret-sched').checked = true;
    retInput.value = toLocalInputValue(meta.retract_at);
    retInput.classList.remove('d-none');
    retInput.required = true;
  } else {
    document.getElementById('ret-manual').checked = true;
    retInput.value = '';
    retInput.classList.add('d-none');
    retInput.required = false;
  }

  scheduleModal.show();
}

async function init() {
  try {
    const { user } = await apiFetch('/api/auth/me');
    if (user.role !== 'admin') {
      alert('仅限管理员访问');
      location.href = '/dashboard.html';
      return;
    }
    await Promise.all([loadUsers(), loadContents()]);
  } catch (err) {
    alert('控制台加载失败：' + err.message);
  }
}

async function loadUsers() {
  const { users } = await apiFetch('/api/admin/users');
  document.getElementById('admin-user-list').innerHTML = users.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${escapeHtml(u.username)} <div class="small text-muted">${escapeHtml(u.email)}</div></td>
      <td>
        <select class="form-select form-select-sm w-auto" data-role-uid="${u.id}">
          ${['user', 'beta', 'admin'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
      </td>
      <td>${u.is_banned ? '<span class="badge bg-danger">已封禁</span>' : '<span class="badge bg-success">正常</span>'}</td>
      <td class="text-end">
        <button class="btn btn-sm ${u.is_banned ? 'btn-outline-success' : 'btn-outline-danger'}"
                data-ban-uid="${u.id}" data-next-ban="${u.is_banned ? 0 : 1}">
          ${u.is_banned ? '解封' : '封禁'}
        </button>
      </td>
    </tr>
  `).join('');
}

async function loadContents() {
  const { contents } = await apiFetch('/api/contents');
  const tbody = document.getElementById('admin-content-list');
  contentsMap.clear();

  if (!contents.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">暂无题库内容</td></tr>';
    return;
  }

  tbody.innerHTML = contents.map(c => {
    contentsMap.set(c.id, c);
    const meta = parseMeta(c.body_json);
    const isPublished = c.status === 'published';
    return `
      <tr>
        <td>${c.id}</td>
        <td>
          ${escapeHtml(c.title)}
          ${renderScheduleBadge(c, meta)}
        </td>
        <td class="small text-muted">${escapeHtml(c.author_name)}</td>
        <td>
          <div class="d-flex gap-2">
            <select class="form-select form-select-sm w-auto" data-cid="${c.id}" data-field="status">
              <option value="draft"     ${c.status === 'draft' ? 'selected' : ''}>草稿 (仅管理员)</option>
              <option value="testing"   ${c.status === 'testing' ? 'selected' : ''}>测试中 (Beta+管理)</option>
              <option value="published" ${c.status === 'published' ? 'selected' : ''}>已发布</option>
              <option value="archived"  ${c.status === 'archived' ? 'selected' : ''}>已收回 (下架)</option>
            </select>
            <select class="form-select form-select-sm w-auto" data-cid="${c.id}" data-field="visibility">
              <option value="public"  ${c.visibility === 'public' ? 'selected' : ''}>公开</option>
              <option value="shared"  ${c.visibility === 'shared' ? 'selected' : ''}>白名单</option>
              <option value="private" ${c.visibility === 'private' ? 'selected' : ''}>私有</option>
            </select>
          </div>
        </td>
        <td class="text-end text-nowrap">
          <button class="btn btn-outline-primary btn-sm" data-sched-cid="${c.id}">发卷 / 定时</button>
          ${isPublished
            ? `<button class="btn btn-outline-warning btn-sm ms-1" data-retract-cid="${c.id}">一键收回</button>`
            : ''
          }
        </td>
      </tr>
    `;
  }).join('');
}

document.getElementById('admin-user-list').addEventListener('change', async e => {
  const uid = Number(e.target.dataset.roleUid);
  if (!uid) return;
  try {
    await apiFetch('/api/admin/users', { method: 'PATCH', body: { user_id: uid, role: e.target.value } });
  } catch (err) {
    alert(err.message);
    await loadUsers();
  }
});

document.getElementById('admin-user-list').addEventListener('click', async e => {
  const uid = Number(e.target.dataset.banUid);
  if (!uid) return;
  try {
    await apiFetch('/api/admin/users', {
      method: 'PATCH',
      body: { user_id: uid, is_banned: Number(e.target.dataset.nextBan) },
    });
    await loadUsers();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById('admin-content-list').addEventListener('change', async e => {
  const cid = e.target.dataset.cid;
  const field = e.target.dataset.field;
  if (!cid || !field) return;
  try {
    await apiFetch(`/api/contents/${cid}`, {
      method: 'PUT',
      body: { [field]: e.target.value },
    });
    await loadContents();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById('admin-content-list').addEventListener('click', async e => {
  const schedCid = e.target.dataset.schedCid;
  if (schedCid) {
    openScheduleModal(schedCid);
    return;
  }

  const retractCid = e.target.dataset.retractCid;
  if (retractCid) {
    const item = contentsMap.get(Number(retractCid));
    const meta = parseMeta(item?.body_json);
    meta.release_at = null;
    meta.retract_at = null;

    try {
      await apiFetch(`/api/contents/${retractCid}`, {
        method: 'PUT',
        body: { status: 'archived', visibility: 'private', body_json: JSON.stringify(meta) },
      });
      await loadContents();
    } catch (err) {
      alert(err.message);
    }
  }
});

init();
