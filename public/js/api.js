export async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  // 401 未登录或被踢出、403 被封禁时自动跳回登录页
  if (res.status === 401 || (res.status === 403 && data.error?.includes('封禁'))) {
    if (location.pathname !== '/' && location.pathname !== '/index.html') {
      alert(data.error || '登录已失效，请重新登录');
      location.href = '/index.html';
    }
  }

  if (!res.ok) throw new Error(data.error || `请求失败 (${res.status})`);
  return data;
}

export function renderRoleBadge(el, role) {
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
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
