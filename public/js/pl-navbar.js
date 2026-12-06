(function () {
  'use strict';

  if (window.__PL_GLOBAL_NAVBAR_LOADED__) return;
  window.__PL_GLOBAL_NAVBAR_LOADED__ = true;

  const SETTINGS_URL = '/settings.html';
  const DASHBOARD_URL = '/dashboard.html';
  const ADMIN_URL = '/admin.html';
  const LOGIN_URL = '/index.html';

  function injectStyles() {
    if (document.getElementById('pl-global-navbar-style')) return;
    const style = document.createElement('style');
    style.id = 'pl-global-navbar-style';
    style.textContent = `
      .pl-global-nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem 1rem;
        padding: 0.55rem 1rem;
        min-height: 54px;
        background-color: #212529;
        color: #fff;
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 0.94rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
      }
      .pl-global-nav-left {
        display: flex;
        align-items: center;
        gap: 0.9rem;
        flex-wrap: wrap;
      }
      .pl-global-brand {
        color: #fff !important;
        font-size: 1.18rem;
        font-weight: 600;
        text-decoration: none !important;
        letter-spacing: -0.01em;
      }
      .pl-global-link {
        color: rgba(255, 255, 255, 0.78) !important;
        text-decoration: none !important;
        font-size: 0.9rem;
      }
      .pl-global-link:hover { color: #fff !important; }
      .pl-global-userbar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-left: auto;
        color: #fff;
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 0.85rem;
        line-height: 1.2;
      }
      .pl-gb-user {
        color: rgba(255, 255, 255, 0.92);
        font-weight: 500;
        max-width: 180px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pl-gb-badge {
        display: inline-block;
        padding: 0.2em 0.52em;
        font-size: 0.72rem;
        font-weight: 700;
        line-height: 1.1;
        border-radius: 0.3rem;
        color: #fff;
        letter-spacing: 0.02em;
      }
      .pl-gb-badge-admin { background-color: #dc3545; }
      .pl-gb-badge-beta  { background-color: #6f42c1; }
      .pl-gb-badge-user  { background-color: #0d6efd; }
      .pl-gb-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.26rem 0.62rem;
        font-size: 0.8rem;
        font-weight: 500;
        line-height: 1.3;
        border-radius: 0.375rem;
        text-decoration: none !important;
        cursor: pointer;
        border: 1px solid rgba(255, 255, 255, 0.38);
        background: transparent;
        color: #fff !important;
        transition: background-color 0.14s, color 0.14s, border-color 0.14s;
        white-space: nowrap;
      }
      .pl-gb-btn:hover {
        background: rgba(255, 255, 255, 0.16);
        color: #fff !important;
      }
      .pl-gb-btn-admin {
        border-color: #ffc107;
        color: #ffc107 !important;
      }
      .pl-gb-btn-admin:hover {
        background: #ffc107;
        color: #000 !important;
      }
      .pl-gb-hidden { display: none !important; }
      @media (max-width: 640px) {
        .pl-global-userbar {
          margin-left: 0;
          width: 100%;
          padding-top: 0.35rem;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createUserBar() {
    const bar = document.createElement('div');
    bar.className = 'pl-global-userbar';
    bar.id = 'pl-global-userbar';
    bar.innerHTML = `
      <a id="pl-gb-admin" href="${ADMIN_URL}" class="pl-gb-btn pl-gb-btn-admin pl-gb-hidden">Admin Console</a>
      <span id="pl-gb-username" class="pl-gb-user pl-gb-hidden"></span>
      <span id="pl-gb-role" class="pl-gb-badge pl-gb-hidden"></span>
      <a id="pl-gb-settings" href="${SETTINGS_URL}" class="pl-gb-btn" title="Account Settings">⚙ Account Settings</a>
      <button id="pl-gb-logout" type="button" class="pl-gb-btn">Logout</button>
    `;
    return bar;
  }

  function normalizeDashboardLinks(nav) {
    nav.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href') || '';
      if (/^https?:\/\/parallelearn\.pages\.dev\/dashboard(\.html)?$/i.test(h)) {
        a.setAttribute('href', DASHBOARD_URL);
      }
    });
    nav.querySelectorAll('button[onclick]').forEach((btn) => {
      const oc = btn.getAttribute('onclick') || '';
      if (/parallelearn\.pages\.dev\/dashboard/i.test(oc)) {
        btn.setAttribute('onclick', "location.href='/dashboard.html'");
      }
    });
  }

  function mountNavbar() {
    if (document.getElementById('pl-global-userbar') || document.querySelector('.nav-user-bar')) {
      return;
    }

    injectStyles();
    const userBar = createUserBar();

    // Find primary nav (ignore skip-nav)
    const navs = Array.from(document.querySelectorAll('nav'));
    const primaryNav = navs.find((n) => !n.classList.contains('skip-nav'));

    if (primaryNav) {
      normalizeDashboardLinks(primaryNav);
      const inner = primaryNav.querySelector('.pl-navbar-inner, .navbar-inner');
      if (inner) {
        // Ensure flex layout pushes userBar to right
        inner.style.display = 'flex';
        inner.style.flexWrap = 'wrap';
        inner.style.alignItems = 'center';
        inner.appendChild(userBar);
      } else {
        primaryNav.style.display = 'flex';
        primaryNav.style.flexWrap = 'wrap';
        primaryNav.style.alignItems = 'center';
        primaryNav.style.gap = '0.5rem 1rem';
        primaryNav.appendChild(userBar);
      }
    } else {
      // No existing navbar: prepend official Parallelearn global navbar
      const nav = document.createElement('nav');
      nav.className = 'pl-global-nav';
      nav.setAttribute('aria-label', 'Global navigation');
      const left = document.createElement('div');
      left.className = 'pl-global-nav-left';
      left.innerHTML = `
        <a class="pl-global-brand" href="${DASHBOARD_URL}">ParallelLearn</a>
        <a class="pl-global-link" href="${DASHBOARD_URL}">Home</a>
      `;
      nav.appendChild(left);
      nav.appendChild(userBar);
      document.body.insertBefore(nav, document.body.firstChild);
    }

    bindAuthAndLogout();
  }

  async function bindAuthAndLogout() {
    const logoutBtn = document.getElementById('pl-gb-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
        } catch (_) {}
        location.href = LOGIN_URL;
      });
    }

    if (location.protocol === 'file:') return;

    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const user = data && data.user;
      if (!user) return;

      const nameEl = document.getElementById('pl-gb-username');
      const roleEl = document.getElementById('pl-gb-role');
      const adminEl = document.getElementById('pl-gb-admin');

      if (nameEl && user.username) {
        nameEl.textContent = user.username;
        nameEl.classList.remove('pl-gb-hidden');
      }
      if (roleEl && user.role) {
        const roleMap = {
          admin: ['ADMIN', 'pl-gb-badge-admin'],
          beta: ['BETA', 'pl-gb-badge-beta'],
          user: ['USER', 'pl-gb-badge-user']
        };
        const [label, cls] = roleMap[user.role] || ['USER', 'pl-gb-badge-user'];
        roleEl.textContent = label;
        roleEl.className = 'pl-gb-badge ' + cls;
      }
      if (adminEl && user.role === 'admin') {
        adminEl.classList.remove('pl-gb-hidden');
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountNavbar);
  } else {
    mountNavbar();
  }
})();
