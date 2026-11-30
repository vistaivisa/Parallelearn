import { apiFetch, renderRoleBadge, escapeHtml } from './api.js';

let currentUser = null;

async function init() {
  const { user } = await apiFetch('/api/auth/me');
  currentUser = user;

  document.getElementById('nav-username').textContent = user.username;
  renderRoleBadge(document.getElementById('nav-role-badge'), user.role);

  if (user.role === 'admin') document.getElementById('nav-admin-link').classList.remove('d-none');
  if (user.role === 'beta') document.getElementById('beta-banner').classList.remove('d-none');

  await loadContents();
}

async function loadContents() {
  const { contents } = await apiFetch('/api/contents');
  const tbody = document.getElementById('content-list');

  if (!contents.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">暂无可访问内容</td></tr>';
    return;
  }

  tbody.innerHTML = contents.map(c => {
    const canManage = currentUser.role === 'admin' || c.author_id === currentUser.id;
    return `
      <tr>
        <td class="fw-medium">${escapeHtml(c.title)}</td>
        <td class="small text-muted">${escapeHtml(c.author_name)}</td>
        <td><span class="badge bg-secondary">${c.visibility}</span></td>
        <td><span class="badge bg-light text-dark border">${c.status}</span></td>
        <td class="text-end">
          ${canManage ? `<button class="btn btn-outline-danger btn-sm" data-del="${c.id}">删除</button>` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

document.getElementById('publish-form').addEventListener('submit', async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  await apiFetch('/api/contents', { method: 'POST', body });
  e.target.reset();
  bootstrap.Modal.getInstance(document.getElementById('publishModal')).hide();
  await loadContents();
});

document.getElementById('content-list').addEventListener('click', async e => {
  const id = e.target.dataset.del;
  if (!id || !confirm('确认删除该内容？')) return;
  await apiFetch(`/api/contents/${id}`, { method: 'DELETE' });
  await loadContents();
});

document.getElementById('btn-logout').addEventListener('click', async () => {
  await apiFetch('/api/auth/logout', { method: 'POST' });
  location.href = '/index.html';
});

init();
