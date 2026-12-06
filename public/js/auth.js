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

async function loadAuthConfig() {
  try {
    const res = await fetch('/api/auth/config', { cache: 'no-store' });
    if (!res.ok) return;
    const cfg = await res.json();
    if (cfg && cfg.allowRegistration === false) {
      document.getElementById('auth-tablist')?.classList.add('d-none');
      document.getElementById('nav-register-item')?.classList.add('d-none');
      document.getElementById('tab-register')?.classList.add('d-none');
    }
  } catch {}
}

redirectIfLoggedIn();
loadAuthConfig();

function bindSendCode(btnId, inputId, purpose) {
  const sendBtn = document.getElementById(btnId);
  const emailInput = document.getElementById(inputId);
  if (!sendBtn || !emailInput) return;

  let timer = null;
  function startCooldown(seconds = 60) {
    let left = seconds;
    sendBtn.disabled = true;
    sendBtn.textContent = `Resend (${left}s)`;
    timer = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(timer);
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send Code';
      } else {
        sendBtn.textContent = `Resend (${left}s)`;
      }
    }, 1000);
  }

  sendBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAlert('Please enter a valid email address.');
      emailInput.focus();
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';
    try {
      await apiFetch('/api/auth/send-code', {
        method: 'POST',
        body: { email, purpose },
      });
      showAlert('Verification code sent. Please check your inbox (and spam/junk folder).', 'success');
      startCooldown(60);
    } catch (err) {
      showAlert(err.message);
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send Code';
    }
  });
}

bindSendCode('btn-send-code', 'reg-email', 'register');
bindSendCode('btn-send-reset-code', 'reset-email', 'reset');

// Sign In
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

// Register
document.getElementById('tab-register').addEventListener('submit', async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    const res = await apiFetch('/api/auth/register', { method: 'POST', body });
    showAlert(`Account created (role: ${res.role}). Please switch to Sign In to log in.`, 'success');
    e.target.reset();
  } catch (err) {
    showAlert(err.message);
  }
});

// Forgot password toggle & submit
const tablist = document.getElementById('auth-tablist');
const tabContent = document.getElementById('auth-tab-content');
const forgotPanel = document.getElementById('forgot-panel');

document.getElementById('btn-show-forgot')?.addEventListener('click', () => {
  tablist.classList.add('d-none');
  tabContent.classList.add('d-none');
  forgotPanel.classList.remove('d-none');
  alertBox.classList.add('d-none');
});

document.getElementById('btn-back-login')?.addEventListener('click', () => {
  forgotPanel.classList.add('d-none');
  tablist.classList.remove('d-none');
  tabContent.classList.remove('d-none');
  alertBox.classList.add('d-none');
});

forgotPanel?.addEventListener('submit', async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    const res = await apiFetch('/api/auth/reset-password', { method: 'POST', body });
    showAlert(res.message || 'Password reset successful.', 'success');
    e.target.reset();
    forgotPanel.classList.add('d-none');
    tablist.classList.remove('d-none');
    tabContent.classList.remove('d-none');
  } catch (err) {
    showAlert(err.message);
  }
});
