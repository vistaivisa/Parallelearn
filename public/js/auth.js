import { apiFetch } from './api.js';

const alertBox = document.getElementById('auth-alert');
const showAlert = (msg, type = 'danger') => {
  alertBox.className = `alert alert-${type} py-2 small`;
  alertBox.textContent = msg;
};

async function redirectIfLoggedIn() {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json().catch(() => ({}));
    if (data.user) {
      location.replace('/dashboard.html');
    }
  } catch {}
}

redirectIfLoggedIn();

document.getElementById('tab-login').addEventListener('submit', async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    await apiFetch('/api/auth/login', { method: 'POST', body });
    location.replace('/dashboard.html');
  } catch (err) {
    showAlert(err.message);
  }
});

document.getElementById('tab-register').addEventListener('submit', async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    const res = await apiFetch('/api/auth/register', { method: 'POST', body });
    showAlert(`注册成功（角色：${res.role}），请切换到登录标签进入平台`, 'success');
    e.target.reset();
  } catch (err) {
    showAlert(err.message);
  }
});
