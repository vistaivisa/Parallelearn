import { apiFetch, escapeHtml } from './api.js';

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

  if (!contents.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">暂无题库内容</td></tr>';
    return;
  }

  tbody.innerHTML = contents.map(c => {
    const isPublished = c.status === 'published';
    return `
      <tr>
        <td>${c.id}</td>
        <td>${escapeHtml(c.title)}</td>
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
        <td class="text-end">
          ${isPublished
            ? `<button class="btn btn-outline-warning btn-sm" data-quick-cid="${c.id}" data-action="retract">一键收回</button>`
            : `<button class="btn btn-outline-success btn-sm" data-quick-cid="${c.id}" data-action="release">一键发布</button>`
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
  const cid = e.target.dataset.quickCid;
  const action = e.target.dataset.action;
  if (!cid || !action) return;

  const body = action === 'release'
    ? { status: 'published', visibility: 'public' }
    : { status: 'archived', visibility: 'private' };

  try {
    await apiFetch(`/api/contents/${cid}`, { method: 'PUT', body });
    await loadContents();
  } catch (err) {
    alert(err.message);
  }
});

init();
