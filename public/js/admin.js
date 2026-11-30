import { apiFetch, escapeHtml } from './api.js';

async function init() {
  const { user } = await apiFetch('/api/auth/me');
  if (user.role !== 'admin') {
    alert('仅限管理员访问');
    location.href = '/dashboard.html';
    return;
  }
  await Promise.all([loadUsers(), loadContents()]);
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
  document.getElementById('admin-content-list').innerHTML = contents.map(c => `
    <tr>
      <td>${c.id}</td>
      <td>${escapeHtml(c.title)}</td>
      <td class="small text-muted">${escapeHtml(c.author_name)}</td>
      <td><span class="badge bg-secondary">${c.visibility}</span> / <span class="badge bg-light text-dark border">${c.status}</span></td>
      <td class="text-end">
        <button class="btn btn-outline-danger btn-sm" data-del-cid="${c.id}">强制删除</button>
      </td>
    </tr>
  `).join('');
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

document.getElementById('admin-content-list').addEventListener('click', async e => {
  const cid = e.target.dataset.delCid;
  if (!cid || !confirm('确认强制删除该内容？')) return;
  await apiFetch(`/api/contents/${cid}`, { method: 'DELETE' });
  await loadContents();
});

init();
