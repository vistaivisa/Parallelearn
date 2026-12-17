(function () {
  'use strict';

  if (window.__PL_GLOBAL_NAVBAR_LOADED__) return;
  window.__PL_GLOBAL_NAVBAR_LOADED__ = true;

  const SETTINGS_URL = '/settings.html';
  const DASHBOARD_URL = '/dashboard.html';
  const ADMIN_URL = '/admin.html';
  const LOGIN_URL = '/index.html';
  const ALLOWED_KEY_RE = /^(parallelLearn:|pl:|pl_|elec201_)/i;
  const WATERMARK_KEY = '__pl_sync_watermark__';
  const RELOAD_GUARD_KEY = '__pl_sync_reloaded_ts__';
  let rawSetItem = Storage.prototype.setItem;

  function injectStyles() {
    if (document.getElementById('pl-global-navbar-style')) return;
    const style = document.createElement('style');
    style.id = 'pl-global-navbar-style';
    style.textContent = `
      /* PrairieLearn-style Brand Hover ("Go home ›") */
      .pl-brand-hover-wrap {
        position: relative !important;
        display: inline-block !important;
        padding: 0.3125rem 0 !important;
        margin-right: 0.9rem !important;
        font-size: 1.2rem !important;
        font-weight: 500 !important;
        color: #fff !important;
        text-decoration: none !important;
        white-space: nowrap !important;
        background: transparent !important;
        border: 0 !important;
        cursor: pointer !important;
        line-height: 1.35 !important;
      }
      .pl-brand-hover-wrap:hover, .pl-brand-hover-wrap:focus { color: #fff !important; }
      .pl-brand-label, .pl-brand-gohome {
        display: inline-block;
        transition: all 0.28s ease-out;
      }
      .pl-brand-gohome {
        opacity: 0;
        position: absolute;
        left: 0;
        bottom: 0;
        font-size: 0.78rem;
        font-weight: 400;
        color: rgba(255, 255, 255, 0.88);
        transform: translate(0, -3px);
        pointer-events: none;
      }
      .pl-brand-hover-wrap:is(:hover, :focus) .pl-brand-label {
        transform: translate(0, -7px);
      }
      .pl-brand-hover-wrap:is(:hover, :focus) .pl-brand-gohome {
        opacity: 1;
        transform: translate(0, 1px);
      }

      /* Fallback full dark navbar when a page has no <nav> */
      .pl-global-nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem 1rem;
        padding: 0.45rem 1rem;
        min-height: 54px;
        background-color: #212529;
        color: #fff;
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 0.94rem;
      }
      .pl-global-nav-left {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .pl-global-link {
        color: rgba(255, 255, 255, 0.72) !important;
        text-decoration: none !important;
        font-size: 0.92rem;
      }
      .pl-global-link:hover { color: #fff !important; }

      /* PrairieLearn-style Right Username Dropdown */
      .pl-user-dropdown {
        position: relative;
        margin-left: auto;
        display: flex;
        align-items: center;
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        z-index: 1200;
      }
      .pl-user-toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.4rem 0.55rem;
        background: transparent;
        border: 0;
        border-radius: 0.375rem;
        color: rgba(255, 255, 255, 0.82);
        font-size: 0.93rem;
        font-weight: 400;
        cursor: pointer;
        white-space: nowrap;
        transition: color 0.15s ease;
      }
      .pl-user-toggle:hover, .pl-user-toggle[aria-expanded="true"] {
        color: #fff;
      }
      .pl-user-caret {
        display: inline-block;
        width: 0;
        height: 0;
        margin-left: 0.15rem;
        vertical-align: middle;
        border-top: 0.32em solid currentColor;
        border-right: 0.3em solid transparent;
        border-left: 0.3em solid transparent;
      }
      .pl-user-badge {
        display: inline-block;
        padding: 0.15em 0.45em;
        font-size: 0.68rem;
        font-weight: 700;
        line-height: 1.1;
        border-radius: 0.25rem;
        color: #fff;
        letter-spacing: 0.02em;
      }
      .pl-user-badge-admin { background-color: #dc3545; }
      .pl-user-badge-beta  { background-color: #6f42c1; }
      .pl-user-badge-user  { background-color: #0d6efd; }

      .pl-user-menu {
        position: absolute;
        top: calc(100% + 4px);
        right: 0;
        min-width: 180px;
        padding: 0.45rem 0;
        background: #fff;
        color: #212529;
        border: 1px solid rgba(0, 0, 0, 0.175);
        border-radius: 0.375rem;
        box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
        display: none;
        flex-direction: column;
        z-index: 1300;
      }
      .pl-user-menu.open { display: flex; }
      .pl-user-menu-item {
        display: block;
        width: 100%;
        padding: 0.38rem 1rem;
        background: transparent;
        border: 0;
        text-align: left;
        font-family: inherit;
        font-size: 0.9rem;
        font-weight: 400;
        color: #212529 !important;
        text-decoration: none !important;
        cursor: pointer;
        white-space: nowrap;
      }
      .pl-user-menu-item:hover {
        background-color: #f8f9fa;
        color: #16181b !important;
      }
      .pl-user-menu-divider {
        height: 0;
        margin: 0.35rem 0;
        border-top: 1px solid #dee2e6;
      }
      .pl-gb-hidden { display: none !important; }
      .pl-imp-banner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem 1rem;
        padding: 0.45rem 1rem;
        background: #fff3cd;
        color: #664d03;
        border-bottom: 1px solid #ffda6a;
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 0.86rem;
        z-index: 1250;
      }
      .pl-imp-btn {
        padding: 0.22rem 0.7rem;
        font-size: 0.8rem;
        font-weight: 600;
        color: #fff;
        background: #212529;
        border: 0;
        border-radius: 0.3rem;
        cursor: pointer;
      }
      .pl-imp-btn:hover { background: #343a40; }
    `;
    document.head.appendChild(style);
  }

  function upgradeBrandElement(nav) {
    const brand = nav.querySelector('.navbar-brand, .pl-brand');
    if (!brand || brand.querySelector('.navbar-brand-hover-label, .pl-brand-gohome')) return;

    const a = document.createElement('a');
    a.className = 'pl-brand-hover-wrap';
    a.href = DASHBOARD_URL;
    a.setAttribute('aria-label', 'ParallelLearn: Go home');
    a.innerHTML = `
      <span class="pl-brand-label">ParallelLearn</span>
      <span class="pl-brand-gohome">Go home &#8250;</span>
    `;
    brand.replaceWith(a);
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

  function createUserDropdown() {
    const wrap = document.createElement('div');
    wrap.className = 'pl-user-dropdown';
    wrap.id = 'pl-global-userbar';
    wrap.innerHTML = `
      <button type="button" class="pl-user-toggle" id="pl-user-toggle" aria-haspopup="true" aria-expanded="false">
        <span id="pl-gb-username">Account</span>
        <span id="pl-gb-role" class="pl-user-badge pl-gb-hidden"></span>
        <span class="pl-user-caret" aria-hidden="true"></span>
      </button>
      <div class="pl-user-menu" id="pl-user-menu" role="menu">
        <a id="pl-gb-admin" href="${ADMIN_URL}" class="pl-user-menu-item pl-gb-hidden" role="menuitem">Admin Console</a>
        <a id="pl-gb-settings" href="${SETTINGS_URL}" class="pl-user-menu-item" role="menuitem">Settings</a>
        <div class="pl-user-menu-divider"></div>
        <button id="pl-gb-logout" type="button" class="pl-user-menu-item" role="menuitem">Log out</button>
      </div>
    `;
    return wrap;
  }

  function mountNavbar() {
    if (document.getElementById('pl-global-userbar')) return;

    injectStyles();
    const dropdown = createUserDropdown();

    const navs = Array.from(document.querySelectorAll('nav'));
    const primaryNav = navs.find((n) => !n.classList.contains('skip-nav'));

    if (primaryNav) {
      upgradeBrandElement(primaryNav);
      normalizeDashboardLinks(primaryNav);

      const inner = primaryNav.querySelector('.pl-navbar-inner, .navbar-inner');
      if (inner) {
        inner.style.display = 'flex';
        inner.style.flexWrap = 'wrap';
        inner.style.alignItems = 'center';
        inner.appendChild(dropdown);
      } else {
        primaryNav.style.display = 'flex';
        primaryNav.style.flexWrap = 'wrap';
        primaryNav.style.alignItems = 'center';
        primaryNav.style.gap = '0.5rem 1rem';
        primaryNav.appendChild(dropdown);
      }
    } else {
      const nav = document.createElement('nav');
      nav.className = 'pl-global-nav';
      nav.setAttribute('aria-label', 'Global navigation');
      const left = document.createElement('div');
      left.className = 'pl-global-nav-left';
      left.innerHTML = `
        <a class="pl-brand-hover-wrap" href="${DASHBOARD_URL}" aria-label="ParallelLearn: Go home">
          <span class="pl-brand-label">ParallelLearn</span>
          <span class="pl-brand-gohome">Go home &#8250;</span>
        </a>
        <a class="pl-global-link" href="${DASHBOARD_URL}">Home</a>
      `;
      nav.appendChild(left);
      nav.appendChild(dropdown);
      document.body.insertBefore(nav, document.body.firstChild);
    }

    bindDropdownEvents();
    bindAuthAndLogout();
    installAutoCloudSync();
  }

  function bindDropdownEvents() {
    const toggle = document.getElementById('pl-user-toggle');
    const menu = document.getElementById('pl-user-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('open')) return;
      if (!e.target.closest('#pl-global-userbar')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  let isSignedIn = false;
  let isImpersonating = false;

  async function stopImpersonating() {
    try {
      const res = await fetch('/api/auth/stop-impersonating', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (res.ok) {
        location.href = ADMIN_URL;
        return;
      }
    } catch (_) {}
    alert('Failed to return to admin account.');
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function mountImpersonationBanner(user, impBy) {
    if (document.getElementById('pl-imp-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'pl-imp-banner';
    banner.className = 'pl-imp-banner';
    const label = user.full_name ? `${user.full_name} (${user.username})` : user.username;
    banner.innerHTML = `
      <div>
        <strong>View as User:</strong> ${escapeHtml(label)} · ${escapeHtml(user.email || '')} · role: <strong>${escapeHtml(user.role || 'user')}</strong>
        <span style="opacity:0.85;">(Cloud progress sync paused in preview mode)</span>
      </div>
      <button type="button" class="pl-imp-btn" id="pl-imp-return">Return to Admin</button>
    `;
    document.body.insertBefore(banner, document.body.firstChild);
    banner.querySelector('#pl-imp-return').addEventListener('click', stopImpersonating);

    // Also add quick Return to Admin button inside dropdown menu
    const menu = document.getElementById('pl-user-menu');
    if (menu && !document.getElementById('pl-gb-return-admin')) {
      const btn = document.createElement('button');
      btn.id = 'pl-gb-return-admin';
      btn.type = 'button';
      btn.className = 'pl-user-menu-item';
      btn.style.fontWeight = '600';
      btn.style.color = '#b45309';
      btn.textContent = 'Return to Admin';
      btn.addEventListener('click', stopImpersonating);
      menu.insertBefore(btn, menu.firstChild);
    }
  }

  async function bindAuthAndLogout() {
    const logoutBtn = document.getElementById('pl-gb-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          localStorage.removeItem(WATERMARK_KEY);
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

      isSignedIn = true;

      const nameEl = document.getElementById('pl-gb-username');
      const roleEl = document.getElementById('pl-gb-role');
      const adminEl = document.getElementById('pl-gb-admin');

      if (nameEl && user.username) {
        nameEl.textContent = user.username;
      }
      if (roleEl && user.role && user.role !== 'user') {
        const roleMap = {
          admin: ['ADMIN', 'pl-user-badge-admin'],
          beta: ['BETA', 'pl-user-badge-beta'],
        };
        const [label, cls] = roleMap[user.role] || [];
        if (label) {
          roleEl.textContent = label;
          roleEl.className = 'pl-user-badge ' + cls;
        }
      }
      if (adminEl && user.role === 'admin') {
        adminEl.classList.remove('pl-gb-hidden');
      }

      if (data.impersonatedBy) {
        isImpersonating = true;
        mountImpersonationBanner(user, data.impersonatedBy);
        // Do NOT sync localStorage to/from cloud while previewing as a student
        checkReleaseNotifications(user);
        return;
      }

      // Incremental auto-download on every login / page load / refresh
      autoPullIncremental();
      checkReleaseNotifications(user);
    } catch (_) {}
  }

  async function checkReleaseNotifications(user) {
    try {
      let pathLower = '/';
      try { pathLower = decodeURIComponent(location.pathname).toLowerCase().replace(/\/+$/, '').replace(/\.html$/i, '') || '/'; } catch {}
      if (pathLower === '/admin' || pathLower === '/index' || pathLower === '/') return;

      const isPortal = pathLower === '/dashboard'
        || pathLower.endsWith('/mock final')
        || pathLower.endsWith('/mock lab quiz')
        || pathLower.endsWith('/practiceproblemset')
        || pathLower.endsWith('/courseportal');

      const [res, notifRes] = await Promise.all([
        isPortal ? fetch('/courses/manifest.json', { credentials: 'same-origin', cache: 'no-store' }) : Promise.resolve(null),
        fetch('/api/user/notifications', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null),
      ]);

      const newItems = [];
      if (res && res.ok) {
        const manifest = await res.json();
        const now = Date.now();
        for (const course of (manifest.courses || [])) {
          for (const item of (course.items || [])) {
            if (!item.notifyRelease || !item.notifyId) continue;
            if (item.releaseAt && now < Date.parse(item.releaseAt)) continue;
            if (item.retractAt && now >= Date.parse(item.retractAt)) continue;
            const seenKey = `pl_notif_seen_${user.id}_${item.contentId || item.href}_${item.notifyId}`;
            if (localStorage.getItem(seenKey) === '1') continue;
            newItems.push({
              title: `${item.course || course.label || course.id} — ${item.title}`,
              subtitle: 'New assessment released',
              href: '/courses/' + item.href,
              seenKey,
            });
          }
        }
      }

      const userNotifIds = [];
      if (notifRes && notifRes.ok) {
        const nd = await notifRes.json().catch(() => ({}));
        for (const n of (nd.notifications || [])) {
          userNotifIds.push(n.id);
          newItems.push({
            title: n.title || 'Notification',
            subtitle: n.message || '',
            href: n.href ? '/courses/' + n.href : '',
            notifId: n.id,
          });
        }
      }

      if (!newItems.length) return;

      const markAllSeen = () => {
        for (const x of newItems) {
          if (x.seenKey) localStorage.setItem(x.seenKey, '1');
        }
        if (userNotifIds.length) {
          fetch('/api/user/notifications', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: userNotifIds }),
          }).catch(() => {});
        }
      };

      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);z-index:2000;display:flex;align-items:center;justify-content:center;padding:16px;';
      const card = document.createElement('div');
      card.style.cssText = 'background:#fff;border-radius:8px;max-width:500px;width:100%;box-shadow:0 12px 32px rgba(0,0,0,0.22);overflow:hidden;font-family:system-ui,-apple-system,sans-serif;';

      const header = document.createElement('div');
      header.style.cssText = 'background:#0d6efd;color:#fff;padding:12px 18px;font-weight:600;font-size:16px;';
      header.textContent = 'Notifications';

      const body = document.createElement('div');
      body.style.cssText = 'padding:16px 18px;color:#212529;font-size:14.5px;';

      const list = document.createElement('div');
      list.style.cssText = 'display:flex;flex-direction:column;gap:8px;max-height:260px;overflow:auto;';
      for (const it of newItems) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;';
        const textWrap = document.createElement('div');
        const lbl = document.createElement('div');
        lbl.style.fontWeight = '600';
        lbl.textContent = it.title;
        textWrap.appendChild(lbl);
        if (it.subtitle) {
          const sub = document.createElement('div');
          sub.style.cssText = 'font-size:13px;color:#475569;margin-top:2px;';
          sub.textContent = it.subtitle;
          textWrap.appendChild(sub);
        }
        row.appendChild(textWrap);
        if (it.href) {
          const a = document.createElement('a');
          a.href = it.href;
          a.textContent = 'Open';
          a.style.cssText = 'color:#0d6efd;font-weight:600;text-decoration:none;white-space:nowrap;';
          a.addEventListener('click', markAllSeen);
          row.appendChild(a);
        }
        list.appendChild(row);
      }
      body.appendChild(list);

      const footer = document.createElement('div');
      footer.style.cssText = 'padding:12px 18px;background:#f8f9fa;border-top:1px solid #dee2e6;display:flex;justify-content:flex-end;';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Got it';
      btn.style.cssText = 'background:#0d6efd;color:#fff;border:none;border-radius:5px;padding:7px 16px;font-size:14px;font-weight:500;cursor:pointer;';
      btn.addEventListener('click', () => {
        markAllSeen();
        overlay.remove();
      });
      footer.appendChild(btn);

      card.append(header, body, footer);
      overlay.appendChild(card);
      document.body.appendChild(overlay);
    } catch (_) {}
  }

  function hasNonEmptyValues(obj) {
    if (!obj || typeof obj !== 'object') return false;
    return Object.values(obj).some((v) => v !== null && v !== undefined && String(v).trim() !== '');
  }

  function isArrayQuestionAnswered(q) {
    if (!q || typeof q !== 'object') return false;
    if (q.status && q.status !== 'unanswered') return true;
    if (q.firstAttempt === 'pass' || q.firstAttempt === 'fail') return true;
    if (typeof q.score === 'number' && q.score > 0) return true;
    if (q.draft && String(q.draft).trim() !== '') return true;
    if (q.submittedAnswer !== null && q.submittedAnswer !== undefined && String(q.submittedAnswer).trim() !== '') return true;
    if (q.drawingDataUrl && String(q.drawingDataUrl).length > 30) return true;
    if (q.notes && String(q.notes).trim() !== '') return true;
    return false;
  }

  function isMapEntryAnswered(e) {
    if (!e || typeof e !== 'object') return false;
    if (typeof e.score === 'number') return true;
    if (e.results) return true;
    if (e.saved || e.revealed) return true;
    if (e.drawingDataUrl && String(e.drawingDataUrl).length > 30) return true;
    if (e.notes && String(e.notes).trim() !== '') return true;
    if (hasNonEmptyValues(e.mcqValues) || hasNonEmptyValues(e.ctrlValues) || hasNonEmptyValues(e.calcValues) || hasNonEmptyValues(e.shortAnswers)) return true;
    if (e.status && e.status !== 'unanswered') return true;
    if (e.selected !== undefined && e.selected !== null && e.selected !== '') return true;
    if (e.answer !== undefined && e.answer !== null && e.answer !== '') return true;
    return false;
  }

  function smartMergeLocal(existingRaw, incomingRaw) {
    if (!existingRaw) return incomingRaw;
    if (!incomingRaw) return existingRaw;
    let ext, inc;
    try {
      ext = JSON.parse(existingRaw);
      inc = JSON.parse(incomingRaw);
    } catch (_) {
      return incomingRaw;
    }
    if (!ext || typeof ext !== 'object' || !inc || typeof inc !== 'object') return incomingRaw;
    const merged = { ...inc };
    if (Array.isArray(ext.questions) && Array.isArray(inc.questions) && ext.questions.length === inc.questions.length) {
      merged.questions = inc.questions.map((incQ, i) => {
        const extQ = ext.questions[i];
        const incAns = isArrayQuestionAnswered(incQ);
        const extAns = isArrayQuestionAnswered(extQ);
        if (!incAns && extAns) return extQ;
        if (incAns && extAns && extQ && extQ.firstAttempt === 'fail' && incQ && incQ.firstAttempt !== 'fail') {
          return { ...incQ, firstAttempt: 'fail' };
        }
        return incQ;
      });
      return JSON.stringify(merged);
    }
    for (const field of ['answers', 'submissions']) {
      if (ext[field] && typeof ext[field] === 'object' && !Array.isArray(ext[field]) &&
          inc[field] && typeof inc[field] === 'object' && !Array.isArray(inc[field])) {
        const outMap = { ...ext[field] };
        for (const [qid, incEntry] of Object.entries(inc[field])) {
          const extEntry = ext[field][qid];
          if (!isMapEntryAnswered(incEntry) && isMapEntryAnswered(extEntry)) {
            outMap[qid] = extEntry;
          } else {
            outMap[qid] = incEntry;
          }
        }
        merged[field] = outMap;
        return JSON.stringify(merged);
      }
    }
    return JSON.stringify(merged);
  }

  async function autoPullIncremental() {
    if (location.protocol === 'file:') return;
    try {
      const since = localStorage.getItem(WATERMARK_KEY) || '';
      const url = since
        ? `/api/user/progress?since=${encodeURIComponent(since)}`
        : '/api/user/progress';

      const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data) return;

      let changedCount = 0;
      if (data.count > 0 && data.items && typeof data.items === 'object') {
        for (const [key, val] of Object.entries(data.items)) {
          if (!ALLOWED_KEY_RE.test(key)) continue;
          const prev = localStorage.getItem(key);
          const incoming = typeof val === 'string' ? val : JSON.stringify(val);
          const merged = smartMergeLocal(prev, incoming);
          if (merged !== prev) {
            rawSetItem.call(window.localStorage, key, merged);
            changedCount++;
          }
        }
      }

      if (data.lastUpdatedAt) {
        rawSetItem.call(window.localStorage, WATERMARK_KEY, data.lastUpdatedAt);
      }

      // If on an active assessment page and new cloud data arrived, reload once so UI reflects it
      const p = location.pathname.toLowerCase();
      const isAssessmentPage = p.startsWith('/courses/') && !p.endsWith('courseportal.html');
      if (changedCount > 0 && isAssessmentPage && data.lastUpdatedAt) {
        if (sessionStorage.getItem(RELOAD_GUARD_KEY) !== data.lastUpdatedAt) {
          sessionStorage.setItem(RELOAD_GUARD_KEY, data.lastUpdatedAt);
          location.reload();
        }
      }
    } catch (_) {}
  }

  /**
   * Lightweight single-key debounced auto-sync:
   * Only uploads the ONE storage_key that just changed (~2-5 KB for text/MCQ quizzes)
   * after 1.5s of idle time, using server-side smart non-blank merge.
   */
  function installAutoCloudSync() {
    if (location.protocol === 'file:' || window.__PL_AUTO_SYNC_HOOKED__) return;
    window.__PL_AUTO_SYNC_HOOKED__ = true;

    const pendingKeys = new Set();
    let syncTimer = null;

    async function flushPending() {
      if (!isSignedIn || isImpersonating || !pendingKeys.size) return;
      const items = {};
      for (const k of pendingKeys) {
        const v = localStorage.getItem(k);
        if (v !== null) items[k] = v;
      }
      pendingKeys.clear();
      if (!Object.keys(items).length) return;

      try {
        const res = await fetch('/api/user/progress', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items, replaceAll: false }),
        });
        if (res.ok) {
          const out = await res.json().catch(() => null);
          if (out && out.serverUpdatedAt) {
            rawSetItem.call(window.localStorage, WATERMARK_KEY, out.serverUpdatedAt);
          }
        }
      } catch (_) {
        // Silent fail when offline; localStorage still holds everything safely
      }
    }

    try {
      rawSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        rawSetItem.call(this, key, value);
        if (this === window.localStorage && typeof key === 'string' && ALLOWED_KEY_RE.test(key)) {
          pendingKeys.add(key);
          clearTimeout(syncTimer);
          syncTimer = setTimeout(flushPending, 1500);
        }
      };
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountNavbar);
  } else {
    mountNavbar();
  }
})();
