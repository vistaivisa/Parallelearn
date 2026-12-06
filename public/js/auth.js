import { apiFetch } from './api.js';

const alertBox = document.getElementById('auth-alert');
const showAlert = (msg, type = 'danger') => {
  alertBox.className = `alert alert-${type} py-2 small`;
  alertBox.textContent = msg;
};

// Redirect to dashboard if already signed in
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

// Send verification code + 60s cooldown
const sendBtn = document.getElementById('btn-send-code');
const emailInput = document.getElementById('reg-email');
let countdownTimer = null;

function startCooldown(seconds = 60) {
  let left = seconds;
  sendBtn.disabled = true;
  sendBtn.textContent = `Resend (${left}s)`;
  countdownTimer = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(countdownTimer);
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send Code';
    } else {
      sendBtn.textContent = `Resend (${left}s)`;
    }
  }, 1000);
}

if (sendBtn && emailInput) {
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
        body: { email, purpose: 'register' },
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
    showAlert(`Account created (role: ${res.role}). Please switch to the Sign In tab to log in.`, 'success');
    e.target.reset();
  } catch (err) {
    showAlert(err.message);
  }
});
