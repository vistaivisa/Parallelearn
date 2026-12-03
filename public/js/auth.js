import { apiFetch } from './api.js';

const alertBox = document.getElementById('auth-alert');
const showAlert = (msg, type = 'danger') => {
  alertBox.className = `alert alert-${type} py-2 small`;
  alertBox.textContent = msg;
};

// 已登录时访问登录页，自动跳转到工作台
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

// 发送验证码 + 60 秒防连点倒计时
const sendBtn = document.getElementById('btn-send-code');
const emailInput = document.getElementById('reg-email');
let countdownTimer = null;

function startCooldown(seconds = 60) {
  let left = seconds;
  sendBtn.disabled = true;
  sendBtn.textContent = `${left}s 后重发`;
  countdownTimer = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(countdownTimer);
      sendBtn.disabled = false;
      sendBtn.textContent = '获取验证码';
    } else {
      sendBtn.textContent = `${left}s 后重发`;
    }
  }, 1000);
}

if (sendBtn && emailInput) {
  sendBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAlert('请先输入有效的邮箱地址');
      emailInput.focus();
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = '发送中...';
    try {
      await apiFetch('/api/auth/send-code', {
        method: 'POST',
        body: { email, purpose: 'register' },
      });
      showAlert('验证码已发送，请查收邮箱（如未收到请检查垃圾邮件箱）', 'success');
      startCooldown(60);
    } catch (err) {
      showAlert(err.message);
      sendBtn.disabled = false;
      sendBtn.textContent = '获取验证码';
    }
  });
}

// 登录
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

// 注册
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
