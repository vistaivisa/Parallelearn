export async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  // Redirect to login on 401 or 403 banned
  if (res.status === 401 || (res.status === 403 && (data.error?.includes('封禁') || data.error?.toLowerCase().includes('banned')))) {
    if (location.pathname !== '/' && location.pathname !== '/index.html') {
      alert(data.error || 'Your session has expired. Please sign in again.');
      location.href = '/index.html';
    }
  }

  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function renderRoleBadge(el, role) {
  if (!el) return;
  const map = {
    admin: ['ADMIN', 'badge-role-admin'],
    beta: ['BETA', 'badge-role-beta'],
    user: ['USER', 'badge-role-user'],
  };
  const [label, cls] = map[role] || ['USER', 'badge-role-user'];
  el.textContent = label;
  el.className = `badge ${cls}`;
}

export function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
