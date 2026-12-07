/* ============================================================================
 * ELEC 201 WeBWorK (math4 v2.20 1:1 Replica) + Parallelearn Exam Engine
 * - Parallelearn unified top navbar & 150-min (2.5h) no-pause countdown timer
 * - Authentic UBC WeBWorK math4 masthead, #site-navigation sidebar, progress bar,
 *   breadcrumb, sticky-nav, .problem-content, inline .codeshard + feedback badge,
 *   #score_summary, and #footer
 * - Strict 6-sig-fig numerical grader (rejects "2+2" expressions)
 * - /api/exams/session sync + localStorage fallback
 * ============================================================================ */
(function () {
  let cfg = null;
  let QUESTIONS = [];
  let DURATION_MIN = 150;
  let DURATION_MS = 150 * 60 * 1000;
  let TOTAL_MAX_PTS = 0;
  let STORAGE_KEY = 'pl_elec201_webwork_mock_1';
  let IS_PRACTICE = false;
  let ASSET_PREFIX = '../../';
  let SET_CODE = 'FINAL_EXAM';

  const sessionInfo = {
    online: false,
    user: { username: 'Student', full_name: '', role: 'student' },
    policy: { examMode: 'practice', answersReleased: true },
    retractAt: null,
    attempt: null,
    serverOffsetMs: 0,
  };

  let state = null;
  let tickerId = null;

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // -------------------------------------------------------------------------
  // Strict WeBWorK Numerical Parser & 6-Sig-Fig Grader
  // -------------------------------------------------------------------------
  function parseStrictNumeric(raw) {
    const s = String(raw ?? '').trim();
    if (!s) return { ok: false, reason: 'empty', msg: 'No answer entered.' };
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) {
      return {
        ok: false,
        reason: 'syntax',
        msg: 'Syntax error: numerical value only (expressions like 2+2 are not allowed).'
      };
    }
    const val = Number(s);
    if (!Number.isFinite(val)) {
      return { ok: false, reason: 'syntax', msg: 'Value is not a finite number.' };
    }
    return { ok: true, val, normalized: s };
  }

  function formatSig(num, sig = 8) {
    if (!Number.isFinite(num)) return String(num);
    if (num === 0) return '0';
    return Number(num.toPrecision(sig)).toString();
  }

  function gradeBlank(blank, rawInput) {
    if (blank.options && blank.options.length) {
      const val = String(rawInput ?? '').trim();
      if (!val) {
        return { entered: '', preview: '—', correct: false, msg: 'No option selected.' };
      }
      const isOk = val === String(blank.ans).trim();
      return {
        entered: val,
        preview: val,
        correct: isOk,
        msg: isOk ? '' : 'Incorrect selection.'
      };
    }
    return gradeNumericBlank(blank, rawInput);
  }

  function gradeNumericBlank(blank, rawInput) {
    const parsed = parseStrictNumeric(rawInput);
    if (!parsed.ok) {
      return {
        entered: String(rawInput ?? ''),
        preview: parsed.reason === 'empty' ? '—' : 'Error',
        correct: false,
        msg: parsed.msg
      };
    }
    const expected = Number(blank.ans);
    const sigFigs = blank.sigFigs || 6;
    let isOk = false;
    if (expected === 0) {
      isOk = Math.abs(parsed.val) <= 1e-6;
    } else {
      const relErr = Math.abs(parsed.val - expected) / Math.abs(expected);
      const tol = blank.relTol ?? (0.5 * Math.pow(10, -(sigFigs - 1)));
      isOk = relErr <= tol;
    }
    return {
      entered: parsed.normalized,
      preview: formatSig(parsed.val, 8),
      correct: isOk,
      msg: isOk ? '' : 'Your answer is not within 6 significant digits of the expected value.'
    };
  }

  // -------------------------------------------------------------------------
  // State & Session Persistence
  // -------------------------------------------------------------------------
  function defaultState() {
    const qs = {};
    for (const q of QUESTIONS) {
      qs[q.id] = {
        attempts: 0,
        score: 0,
        inputs: {},
        results: null,
        summaryRows: null,
        isPreview: false,
        showSol: false
      };
    }
    return {
      started: false,
      finished: false,
      startedAtMs: null,
      submittedAtMs: null,
      sidebarCollapsed: false,
      view: 'question',
      focusIdx: 0,
      qs
    };
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return { ...base, ...parsed, qs: { ...base.qs, ...(parsed.qs || {}) } };
    } catch {
      return defaultState();
    }
  }

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function nowServerMs() {
    return Date.now() + sessionInfo.serverOffsetMs;
  }

  function getRemainingMs() {
    if (!state.startedAtMs) return DURATION_MS;
    return Math.max(0, (state.startedAtMs + DURATION_MS) - nowServerMs());
  }

  function fmtClock(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = x => String(x).padStart(2, '0');
    return `${h}:${pad(m)}:${pad(s)}`;
  }

  async function initSession() {
    try {
      const res = await fetch('/api/exams/session?path=' + encodeURIComponent(location.pathname), {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        sessionInfo.online = true;
        sessionInfo.user = data.user || sessionInfo.user;
        sessionInfo.policy = data.policy || sessionInfo.policy;
        sessionInfo.retractAt = data.retractAt || null;
        sessionInfo.attempt = data.attempt || null;
        if (data.serverNowMs) sessionInfo.serverOffsetMs = data.serverNowMs - Date.now();

        if (!IS_PRACTICE && sessionInfo.attempt) {
          if (sessionInfo.attempt.status === 'submitted') {
            state.started = true;
            state.finished = true;
            state.startedAtMs = sessionInfo.attempt.startedAtMs;
            state.submittedAtMs = sessionInfo.attempt.submittedAtMs;
          } else if (sessionInfo.attempt.status === 'in_progress') {
            state.started = true;
            state.finished = false;
            state.startedAtMs = sessionInfo.attempt.startedAtMs;
          }
          saveLocalState();
        } else if (!IS_PRACTICE && sessionInfo.policy.examMode === 'single_attempt' && state.finished) {
          state = defaultState();
          saveLocalState();
        }
      }
    } catch {}
    if (!sessionInfo.online) {
      try {
        const me = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
        if (me.ok) {
          const d = await me.json();
          if (d && d.user) sessionInfo.user = d.user;
          sessionInfo.online = true;
        }
      } catch {}
    }
    if (IS_PRACTICE) {
      state.started = true;
      state.finished = false;
    }
    render();
    if (!IS_PRACTICE) startTicker();
  }

  function startTicker() {
    if (tickerId) clearInterval(tickerId);
    tickerId = setInterval(() => {
      if (!state.started || state.finished) return;
      const rem = getRemainingMs();
      const el = document.getElementById('nav-timer');
      if (el) {
        el.textContent = fmtClock(rem);
        el.className = 'timer-pill' + (rem < 600000 ? ' low' : '');
      }
      if (rem <= 0) finishExam(true);
    }, 500);
  }

  function autosaveToServer() {
    if (!sessionInfo.online || !state.started || state.finished) return;
    fetch('/api/exams/session', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: location.pathname,
        action: 'autosave',
        score: totalScore(),
        maxScore: TOTAL_MAX_PTS,
        answerJson: JSON.stringify(state.qs),
      }),
    }).catch(() => {});
  }

  // -------------------------------------------------------------------------
  // Scoring & Dual-Part Evaluation
  // -------------------------------------------------------------------------
  function totalScore() {
    return QUESTIONS.reduce((s, q) => s + (state.qs[q.id]?.score || 0), 0);
  }

  function partScores() {
    let circuitsEarned = 0, circuitsMax = 0;
    let elecEarned = 0, elecMax = 0;
    for (const q of QUESTIONS) {
      const sc = state.qs[q.id]?.score || 0;
      if (q.part === 'electronics') {
        elecEarned += sc;
        elecMax += q.points || 0;
      } else {
        circuitsEarned += sc;
        circuitsMax += q.points || 0;
      }
    }
    const total = circuitsEarned + elecEarned;
    const minPartRequired = TOTAL_MAX_PTS * 0.25;
    const circuitsPass = circuitsEarned >= minPartRequired;
    const elecPass = elecEarned >= minPartRequired;
    const overallPass = total >= TOTAL_MAX_PTS * 0.5 && circuitsPass && elecPass;
    return {
      circuitsEarned, circuitsMax, circuitsPass,
      elecEarned, elecMax, elecPass,
      total, minPartRequired, overallPass
    };
  }

  function gradeQuestionInternal(q) {
    if (q.kind === 'placeholder') return;
    const st = state.qs[q.id];
    st.attempts++;
    st.isPreview = false;

    const results = {};
    const summaryRows = [];
    let correctCount = 0;
    for (const b of q.blanks) {
      const res = gradeBlank(b, st.inputs[b.key]);
      results[b.key] = res.correct;
      if (res.correct) correctCount++;
      summaryRows.push({
        label: b.shortLabel || b.label,
        entered: res.entered,
        preview: res.preview,
        correct: res.correct,
        msg: res.msg
      });
    }
    st.results = results;
    st.summaryRows = summaryRows;
    const attemptScore = Math.round((correctCount / q.blanks.length) * q.points * 100) / 100;
    st.score = Math.max(st.score || 0, attemptScore);
  }

  function collectInputs(qId) {
    const st = state.qs[qId];
    document.querySelectorAll('[data-bkey]').forEach(el => {
      st.inputs[el.dataset.bkey] = el.value;
    });
  }

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------
  async function startExam() {
    const cb = document.getElementById('honor-check');
    if (!cb || !cb.checked) return;
    const btn = document.getElementById('btn-start-exam');
    if (btn) btn.disabled = true;

    const nowMs = nowServerMs();
    if (sessionInfo.online) {
      try {
        const res = await fetch('/api/exams/session', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: location.pathname, action: 'start' }),
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data.error || 'Unable to start exam.');
          if (btn) btn.disabled = false;
          return;
        }
        sessionInfo.attempt = data.attempt;
        sessionInfo.policy = data.policy || sessionInfo.policy;
        state.startedAtMs = data.attempt?.startedAtMs || nowMs;
      } catch {
        state.startedAtMs = nowMs;
      }
    } else {
      state.startedAtMs = nowMs;
    }

    state.started = true;
    state.finished = false;
    state.view = 'question';
    state.focusIdx = 0;
    saveLocalState();
    render();
  }

  async function finishExam(autoTimeout = false) {
    if (state.finished) return;
    if (!autoTimeout && !confirm('Submit and finish the Final Exam? Once submitted, you cannot edit answers.')) return;

    for (const q of QUESTIONS) {
      if (q.kind !== 'placeholder') {
        const st = state.qs[q.id];
        if (st.attempts === 0 && Object.values(st.inputs || {}).some(v => String(v || '').trim() !== '')) {
          gradeQuestionInternal(q);
        }
      }
    }

    state.finished = true;
    state.submittedAtMs = nowServerMs();
    state.view = 'overview';
    saveLocalState();

    if (sessionInfo.online) {
      try {
        const res = await fetch('/api/exams/session', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: location.pathname,
            action: 'submit',
            score: totalScore(),
            maxScore: TOTAL_MAX_PTS,
            answerJson: JSON.stringify(state.qs),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          sessionInfo.attempt = data.attempt;
          sessionInfo.policy = data.policy || sessionInfo.policy;
        }
      } catch {}
    }
    render();
  }

  async function resetPractice() {
    if (sessionInfo.policy.examMode === 'single_attempt') {
      alert('Single Attempt mode is active. Only an instructor/admin can reset your attempt.');
      return;
    }
    if (!confirm('Start a fresh 150-minute timed attempt? Current answers will be cleared.')) return;
    if (sessionInfo.online) {
      try {
        await fetch('/api/exams/session', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: location.pathname, action: 'reset_practice' }),
        });
      } catch {}
    }
    state = defaultState();
    saveLocalState();
    render();
  }

  window.ELEC201Exam = {
    startExam,
    finishExam: () => finishExam(false),
    resetPractice,
    toggleSidebar() {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      saveLocalState();
      render();
    },
    goOverview() {
      state.view = 'overview';
      saveLocalState();
      render();
    },
    goQuestion(idx) {
      state.view = 'question';
      state.focusIdx = idx;
      saveLocalState();
      render();
    },
    previewAnswers(qId) {
      const q = QUESTIONS.find(x => x.id === qId);
      const st = state.qs[qId];
      if (!q || q.kind === 'placeholder') return;
      collectInputs(qId);
      st.isPreview = true;
      st.summaryRows = q.blanks.map(b => {
        if (b.options && b.options.length) {
          const v = String(st.inputs[b.key] ?? '').trim();
          return {
            label: b.shortLabel || b.label,
            entered: v || '—',
            preview: v || '—',
            correct: null,
            msg: v ? 'Preview only (no attempt used).' : 'No option selected.'
          };
        }
        const parsed = parseStrictNumeric(st.inputs[b.key]);
        return {
          label: b.shortLabel || b.label,
          entered: String(st.inputs[b.key] ?? ''),
          preview: parsed.ok ? formatSig(parsed.val, 8) : 'Error',
          correct: null,
          msg: parsed.ok ? 'Preview only (no attempt used).' : parsed.msg
        };
      });
      saveLocalState();
      render();
    },
    toggleSolution(qId) {
      const st = state.qs[qId];
      if (!st) return;
      st.showSol = !st.showSol;
      saveLocalState();
      render();
    },
    submitAnswers(qId) {
      if (state.finished) return;
      const q = QUESTIONS.find(x => x.id === qId);
      if (!q || q.kind === 'placeholder') return;
      collectInputs(qId);
      gradeQuestionInternal(q);
      saveLocalState();
      autosaveToServer();
      render();
    },
    toggleUserMenu(e) {
      if (e) e.stopPropagation();
      const m = document.getElementById('nav-user-menu');
      if (m) m.classList.toggle('open');
    },
    async logout() {
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      } catch {}
      location.href = '/index.html';
    }
  };

  // -------------------------------------------------------------------------
  // Renderers
  // -------------------------------------------------------------------------
  function canShowAnswers() {
    if (!state.finished) return false;
    return sessionInfo.policy.answersReleased !== false;
  }

  function getDisplayName() {
    const fn = (sessionInfo.user.full_name || '').trim();
    return fn || sessionInfo.user.username || 'Student';
  }

  function getQuestionMeta(q) {
    const st = state.qs[q.id];
    return { st, maxAtt: Infinity, attemptsLeft: 'Unlimited', nextAvail: state.finished ? 0 : q.points };
  }

  function renderNavbar() {
    const rem = getRemainingMs();
    const timerCls = state.finished ? 'timer-pill done' : (state.started && rem < 600000 ? 'timer-pill low' : 'timer-pill');
    const timerTxt = !state.started ? fmtClock(DURATION_MS) : (state.finished ? 'Submitted' : fmtClock(rem));
    const isAdmin = sessionInfo.user.role === 'admin';
    return `
      <nav class="pl-navbar">
        <div class="pl-nav-left">
          <a class="pl-brand" href="../../dashboard.html">Parallelearn</a>
          <span class="pl-course">ELEC 201 · WeBWorK Final</span>
        </div>
        <div class="pl-nav-right">
          <span id="nav-timer" class="${timerCls}" title="2.5-hour exam timer cannot be paused">${timerTxt}</span>
          <div class="nav-user-wrap">
            <button type="button" class="nav-user-btn" onclick="ELEC201Exam.toggleUserMenu(event)">
              <span>${esc(getDisplayName())}</span>
              <span class="nav-user-caret"></span>
            </button>
            <div id="nav-user-menu" class="nav-user-menu">
              ${isAdmin ? `<a href="../../admin.html" class="nav-user-item">Admin Console</a>` : ''}
              <a href="../../settings.html" class="nav-user-item">Settings</a>
              <div class="nav-user-divider"></div>
              <button type="button" class="nav-user-item" onclick="ELEC201Exam.logout()">Log out</button>
            </div>
          </div>
        </div>
      </nav>
    `;
  }

  function renderPreExamGate() {
    const isSingle = sessionInfo.policy.examMode === 'single_attempt';
    const uname = getDisplayName();
    return `
      <div class="overview-wrap" style="margin-top:26px;">
        <div class="pl-card">
          <div class="pl-card-header dark">
            <span>Exam Information — ${esc(cfg.title)}</span>
          </div>
          <div class="pl-card-body">
            <div class="info-grid">
              <div class="info-box"><div class="info-lbl">Time Limit</div><div class="info-val">${DURATION_MIN} minutes (2.5 hrs)</div></div>
              <div class="info-box"><div class="info-lbl">Problems</div><div class="info-val">${QUESTIONS.length} (4 Circuits + 4 Electronics)</div></div>
              <div class="info-box"><div class="info-lbl">Total Points</div><div class="info-val">${TOTAL_MAX_PTS} pts</div></div>
            </div>
            <div class="alert-box warn">
              <strong>ELEC 201 Final Policy:</strong>
              <ul style="margin:6px 0 0 18px;padding:0;">
                <li>Numerical answers must be accurate to at least <strong>6 significant digits</strong> (expressions like <code>2+2</code> are marked incorrect).</li>
                <li>Each problem allows <strong>unlimited attempts</strong> during the 150-minute exam window with <strong>full credit</strong>.</li>
                <li>Passing requires <strong>&ge; 50% overall</strong> AND <strong>&ge; 25% of total exam</strong> in both Circuits and Electronics.</li>
                <li>Mode: <strong>${isSingle ? 'Single Attempt' : 'Unlimited Practice'}</strong>.</li>
              </ul>
            </div>
            <label class="honor-row">
              <input type="checkbox" id="honor-check" onchange="document.getElementById('btn-start-exam').disabled = !this.checked;" />
              <span>I confirm that I am <strong>${esc(uname)}</strong>, I will abide by UBC Academic Integrity rules, and I understand the 150-minute timer cannot be paused once started.</span>
            </label>
          </div>
          <div class="pl-card-footer" style="justify-content:center;">
            <button id="btn-start-exam" class="btn btn-primary" disabled onclick="ELEC201Exam.startExam()">Start WeBWorK Final</button>
          </div>
        </div>
      </div>
    `;
  }

  function isProblemCorrect(q, st) {
    if (!st || !st.results || !q.blanks || !q.blanks.length) return false;
    return q.blanks.every(b => st.results[b.key] === true);
  }

  function renderMasthead() {
    const rem = getRemainingMs();
    const timerCls = state.finished ? 'timer-pill done' : (state.started && rem < 600000 ? 'timer-pill low' : 'timer-pill');
    const timerTxt = !state.started ? fmtClock(DURATION_MS) : (state.finished ? 'Submitted' : fmtClock(rem));
    return `
      <div class="masthead" role="banner">
        <div class="webwork-logo">
          <button type="button" class="navbar-toggler ms-3 me-2 p-0 fa-2x" id="toggle-sidebar" aria-controls="site-navigation" onclick="ELEC201Exam.toggleSidebar()">
            <span id="toggle-sidebar-icon">
              <span style="font-size:20px;line-height:1;">☰</span>
              <span class="visually-hidden">toggle sidebar</span>
            </span>
          </button>
          <a href="#" onclick="ELEC201Exam.goOverview();return false;"><img alt="WeBWonK" src="${ASSET_PREFIX}vendor/webwork/webwork_logo.svg"></a>
        </div>
        <div class="institution-logo">
          <nav class="ww-pl-nav" aria-label="Parallelearn navigation">
            <a href="${ASSET_PREFIX}dashboard.html">Dashboard</a>
            <a href="${IS_PRACTICE ? '../' : ''}TopHat.html">Top Hat</a>
            <a href="${IS_PRACTICE ? '../' : ''}Mock%20Final%201.html">Mock Final</a>
          </nav>
        </div>
        <div class="login-status">
          ${IS_PRACTICE ? '' : `<span id="nav-timer" class="${timerCls}">${timerTxt}</span>`}
          <span>Logged in as</span>
          <div class="nav-user-wrap">
            <button type="button" class="nav-user-btn" onclick="ELEC201Exam.toggleUserMenu(event)">
              <span>${esc(getDisplayName())}</span>
              <span class="nav-user-caret"></span>
            </button>
            <div id="nav-user-menu" class="nav-user-menu">
              <a href="${ASSET_PREFIX}dashboard.html" class="nav-user-item">Dashboard</a>
              ${sessionInfo.user.role === 'admin' ? `<a href="${ASSET_PREFIX}admin.html" class="nav-user-item">Admin Console</a>` : ''}
              <a href="${ASSET_PREFIX}settings.html" class="nav-user-item">Settings</a>
              <div class="nav-user-divider"></div>
              <button type="button" class="nav-user-item" onclick="ELEC201Exam.logout()">Log out</button>
            </div>
          </div>
          ${IS_PRACTICE
            ? `<button type="button" class="btn btn-light btn-sm" onclick="ELEC201Exam.resetPractice()">Reset</button>`
            : (!state.finished ? `<button type="button" class="btn btn-light btn-sm" onclick="ELEC201Exam.finishExam()">Submit Exam</button>` : '')
          }
        </div>
      </div>
    `;
  }

  function isProblemPartial(q, st) {
    if (!st || !st.results || !q.blanks || !q.blanks.length) return false;
    const cnt = q.blanks.filter(b => st.results[b.key] === true).length;
    return cnt > 0 && cnt < q.blanks.length;
  }

  function renderSidebar(activeIdx) {
    const solvedCount = QUESTIONS.filter(q => isProblemCorrect(q, state.qs[q.id])).length;
    const inProgressCount = QUESTIONS.filter(q => state.qs[q.id]?.attempts > 0 && !isProblemCorrect(q, state.qs[q.id])).length;
    const okPct = Math.round((solvedCount / QUESTIONS.length) * 100);
    const inProgPct = Math.round((inProgressCount / QUESTIONS.length) * 100);
    const barLabel = solvedCount === QUESTIONS.length ? '★Perfect★' : '';

    return `
      <nav id="site-navigation" class="d-flex flex-column bg-light ${state.sidebarCollapsed ? 'toggle-width' : ''}" aria-label="main navigation">
        <div id="site-links">
          <ul class="nav flex-column">
            <li class="list-group-item nav-item"><a class="nav-link" href="${ASSET_PREFIX}dashboard.html">Parallelearn Home</a></li>
            ${cfg.portalHref ? `<li class="list-group-item nav-item"><a class="nav-link" href="${esc(cfg.portalHref)}">Topic Portal</a></li>` : ''}
            <li class="list-group-item nav-item"><a class="nav-link" href="#" onclick="ELEC201Exam.goOverview();return false;">Assignments</a></li>
            <li class="list-group-item nav-item">
              <ul class="nav flex-column">
                <li class="list-group-item nav-item"><a class="nav-link ${state.view === 'overview' ? 'active' : ''}" href="#" onclick="ELEC201Exam.goOverview();return false;">${esc(SET_CODE)}</a></li>
                ${state.view === 'question' ? `
                <li class="list-group-item nav-item">
                  <ul class="nav flex-column">
                    <li class="list-group-item nav-item"><a class="nav-link active" href="#" onclick="return false;">Problem ${activeIdx + 1}</a></li>
                  </ul>
                </li>` : ''}
              </ul>
            </li>
            <li class="list-group-item nav-item"><a class="nav-link" href="${ASSET_PREFIX}settings.html">Account Settings</a></li>
            <li class="list-group-item nav-item"><a class="nav-link" href="#" onclick="ELEC201Exam.goOverview();return false;">Grades</a></li>
          </ul>
        </div>
        <div id="siblings">
          <div class="info-box bg-light">
            <h2>Problems</h2>
            <div class="progress set-progress" aria-label="progress bar for current problem set" role="figure">
              ${okPct > 0 ? `<div class="progress-bar correct-progress" style="width:${okPct}%" role="figure"></div>` : ''}
              ${inProgPct > 0 ? `<div class="progress-bar inprogress-progress" style="width:${inProgPct}%" role="figure"></div>` : ''}
              ${barLabel ? `<span class="ww-progress-text">${barLabel}</span>` : ''}
            </div>
            <ul class="nav flex-column problem-list">
              ${QUESTIONS.map((q, i) => {
                const st = state.qs[q.id];
                const isAct = state.view === 'question' && i === activeIdx;
                const ok = isProblemCorrect(q, st);
                const partial = isProblemPartial(q, st);
                let mark = '';
                if (ok) mark = '<span class="ww-mark-ok">✓</span>';
                else if (partial) mark = '<span class="ww-mark-partial">⍻</span>';
                else if (st.attempts > 0) mark = '<span class="ww-mark-bad">✗</span>';
                return `
                  <li class="nav-item">
                    <a class="nav-link ${isAct ? 'active' : ''}" href="#" onclick="ELEC201Exam.goQuestion(${i});return false;">
                      <span>Problem ${i + 1}</span>
                      ${mark}
                    </a>
                  </li>
                `;
              }).join('')}
            </ul>
          </div>
        </div>
      </nav>
    `;
  }

  function renderBreadcrumb(label) {
    return `
      <div id="breadcrumb-row" class="row my-2">
        <div class="col-12 d-flex align-items-center">
          <nav id="breadcrumb-navigation" aria-label="breadcrumb navigation" class="w-100 bg-light">
            <ol class="breadcrumb">
              <li class="breadcrumb-item"><a href="#" onclick="ELEC201Exam.goOverview();return false;">WeBWorK</a></li>
              <li class="breadcrumb-item"><a href="#" onclick="ELEC201Exam.goOverview();return false;">2026W1 V ELEC V 201 101 2026W1</a></li>
              <li class="breadcrumb-item"><a href="#" onclick="ELEC201Exam.goOverview();return false;">${esc(SET_CODE)}</a></li>
              <li class="breadcrumb-item active">${esc(label)}</li>
            </ol>
          </nav>
        </div>
      </div>
    `;
  }

  function renderOutputSummary(st) {
    if (!st.summaryRows || !st.summaryRows.length) return '';
    let alertHtml = '';
    if (st.isPreview) {
      alertHtml = `<div class="alert alert-info py-2 mb-2">Previewing your answers. No attempt was recorded.</div>`;
    } else {
      const allOk = st.summaryRows.every(r => r.correct);
      alertHtml = allOk
        ? `<div class="ResultsWithoutError alert alert-success py-2 mb-2">All of the answers above are correct.</div>`
        : `<div class="ResultsWithError alert alert-danger py-2 mb-2">At least one of the answers above is NOT correct.</div>`;
    }
    const rows = st.summaryRows.map(r => {
      const cls = r.correct === null ? 'table-info' : (r.correct ? 'table-success' : 'table-danger');
      const txt = r.correct === null ? 'preview' : (r.correct ? 'correct' : 'incorrect');
      return `
        <tr>
          <td><code>${esc(r.entered)}</code></td>
          <td><code>${esc(r.preview)}</code></td>
          <td class="${cls} fw-semibold">${txt}</td>
          <td>${esc(r.msg)}</td>
        </tr>
      `;
    }).join('');

    return `
      ${alertHtml}
      <table class="attemptResults table table-bordered table-sm mb-3">
        <thead class="table-light"><tr><th>Entered</th><th>Answer Preview</th><th>Result</th><th>Message</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function renderOverview() {
    const ps = partScores();
    const pct = TOTAL_MAX_PTS ? Math.round((ps.total / TOTAL_MAX_PTS) * 100) : 0;
    const isSingle = sessionInfo.policy.examMode === 'single_attempt';

    const rows = QUESTIONS.map((q, idx) => {
      const { st, maxAtt, attemptsLeft } = getQuestionMeta(q);
      const partTag = q.part === 'electronics' ? 'Part II · Electronics' : 'Part I · Circuits';
      const statusTxt = q.kind === 'placeholder'
        ? '<span class="badge bg-secondary">Slot Ready</span>'
        : (st.attempts === 0 ? 'Not attempted' : (st.score >= q.points ? '<span class="text-success fw-bold">100%</span>' : `${Math.round((st.score / q.points) * 100)}%`));
      return `
        <tr>
          <td><a href="#" onclick="ELEC201Exam.goQuestion(${idx});return false;">Problem ${idx + 1}: ${esc(q.title)}</a></td>
          <td>${partTag}</td>
          <td>${q.kind === 'placeholder' ? '—' : `${st.attempts} (Unlimited)`}</td>
          <td><strong>${st.score.toFixed(2).replace(/\.?0+$/, '')}</strong> / ${q.points}</td>
          <td>${statusTxt}</td>
        </tr>
      `;
    }).join('');

    return `
      ${renderMasthead()}
      ${renderSidebar(-1)}
      <div class="d-flex">
        <div id="content" class="container-fluid flex-grow-1 ${state.sidebarCollapsed ? 'toggle-width' : ''}">
          ${renderBreadcrumb('Problem List')}
          <div class="row">
            <div class="col-12">
              <h1 id="page-title" class="page-title">
                <span dir="ltr">FINAL_EXAM</span>: Problem List
                <span class="problem-sub-header d-block">(8 Problems · ${TOTAL_MAX_PTS} points · 150 minutes)</span>
              </h1>
            </div>
          </div>
          <div class="row mb-2">
            <div class="col-lg-10">
              ${state.finished ? `
                <div class="alert ${ps.overallPass ? 'alert-success' : 'alert-danger'}">
                  <strong>Exam Submitted</strong> — Total: <strong>${ps.total.toFixed(2).replace(/\.?0+$/, '')} / ${TOTAL_MAX_PTS} (${pct}%)</strong>.
                  ${ps.overallPass ? 'Passed both Circuits & Electronics thresholds.' : 'Did not meet dual-part passing threshold (≥25% of total exam in each part and ≥50% overall).'}
                </div>
              ` : ''}
              <div class="ww-parts-grid">
                <div class="ww-part-box">
                  <div class="lbl">Part I · Circuits (Q1–Q4)</div>
                  <div class="val">${ps.circuitsEarned.toFixed(2).replace(/\.?0+$/, '')} / ${ps.circuitsMax}</div>
                  <div class="sub">Min required: ${ps.minPartRequired} pts (${ps.circuitsPass ? '✓ Passing' : 'Below threshold'})</div>
                </div>
                <div class="ww-part-box">
                  <div class="lbl">Part II · Electronics (Q5–Q8)</div>
                  <div class="val">${ps.elecEarned.toFixed(2).replace(/\.?0+$/, '')} / ${ps.elecMax}</div>
                  <div class="sub">Min required: ${ps.minPartRequired} pts (${ps.elecPass ? '✓ Passing' : 'Below threshold'})</div>
                </div>
                <div class="ww-part-box">
                  <div class="lbl">Total Recorded Score</div>
                  <div class="val">${pct}%</div>
                  <div class="sub">${state.finished ? 'Solutions unlocked in each problem' : 'Exam in progress'}</div>
                </div>
              </div>
              <table class="table table-bordered table-hover table-sm">
                <thead class="table-light"><tr><th>Problem</th><th>Section</th><th>Attempts Left</th><th>Score</th><th>Status</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
              <div class="mt-3 d-flex gap-2">
                ${!state.finished ? `<button class="btn btn-danger" onclick="ELEC201Exam.finishExam()">Submit Final Exam</button>` : ''}
                ${state.finished && !isSingle ? `<button class="btn btn-primary" onclick="ELEC201Exam.resetPractice()">Practice Again</button>` : ''}
              </div>
            </div>
          </div>
          <div id="footer" role="contentinfo" class="row">
            <div class="col-lg-10">
              <div id="copyright">WeBWorK © 1996-2025 | theme: math4 | ww_version: 2.20 | pg_version 2.20 · Parallelearn</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderQuestion() {
    const idx = state.focusIdx;
    const q = QUESTIONS[idx];
    const { st } = getQuestionMeta(q);
    const done = state.finished;
    const ansReady = IS_PRACTICE ? Boolean(st.showSol) : canShowAnswers();

    let problemBody = '';
    if (q.kind === 'placeholder') {
      problemBody = `
        <div class="problem">
          <div id="problem_body" class="problem-content" dir="ltr">
            <p><strong>Problem ${idx + 1} (${q.part === 'electronics' ? 'Part II: Electronics' : 'Part I: Circuits'}) — Format Preview Slot</strong></p>
            <p>Planned Topic: <strong>${esc(q.title)}</strong> (${q.points} points)</p>
            <p class="text-muted mb-0">${esc(q.summary)}</p>
          </div>
        </div>
      `;
    } else {
      const inputsHtml = q.blanks.map((b, bi) => {
        const val = st.inputs[b.key] ?? '';
        const cls = st.results ? (st.results[b.key] ? 'correct' : 'incorrect') : '';
        const fbBtn = st.results
          ? `<button type="button" class="ww-feedback-btn btn btn-sm ${st.results[b.key] ? 'btn-success' : 'btn-danger'} ms-2"><i class="${st.results[b.key] ? 'correct' : 'incorrect'}"></i></button>`
          : '';
        const inputHtml = (b.options && b.options.length)
          ? `<select class="form-select form-select-sm d-inline-block w-auto ${cls}" data-bkey="${b.key}" ${done ? 'disabled' : ''}>
               <option value="">-- Select --</option>
               ${b.options.map(op => `<option value="${esc(op)}" ${val === op ? 'selected' : ''}>${esc(op)}</option>`).join('')}
             </select>`
          : `<div class="mv-container input-group d-inline-flex flex-nowrap w-auto">
               <input type="text" class="codeshard ${cls}" data-bkey="${b.key}" value="${esc(val)}" size="10" aria-label="answer ${bi + 1}" spellcheck="false" autocomplete="off" ${done ? 'disabled' : ''} />
               <button type="button" class="btn btn-sm btn-secondary codeshard-btn" aria-label="Numerical input" tabindex="-1"><svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="0" y="0" width="3" height="3"/><rect x="4.5" y="0" width="3" height="3"/><rect x="9" y="0" width="3" height="3"/><rect x="0" y="4.5" width="3" height="3"/><rect x="4.5" y="4.5" width="3" height="3"/><rect x="9" y="4.5" width="3" height="3"/><rect x="0" y="9" width="3" height="3"/><rect x="4.5" y="9" width="3" height="3"/><rect x="9" y="9" width="3" height="3"/></svg></button>
             </div>`;
        return `
          <div class="ww-answer-line">
            <span>${b.label}</span>
            <div class="text-nowrap d-inline">
              ${inputHtml}
              ${fbBtn}
            </div>
            <span>${esc(b.unit || '')}</span>
            ${ansReady ? `<span class="ms-2 text-success fw-semibold">Answer: <code>${esc(b.ans)} ${esc(b.unit || '')}</code></span>` : ''}
          </div>
        `;
      }).join('');

      problemBody = `
        <div class="row"><div id="output_summary" class="col-lg-10">${renderOutputSummary(st)}</div></div>
        <div class="row">
          <div class="col-lg-10">
            <div class="problem">
              <div id="problem_body" class="problem-content" dir="ltr">
                <div id="output_problem_body"><div class="PGML">
                  ${q.prompt}
                  ${q.paramsText ? `<div style="margin-top:1em"><em>${esc(q.paramsText)}</em></div>` : ''}
                  <div style="margin-top:1em">
                    <b>Note:</b> In this problem, you may only submit numerical answers accurate to the six most significant digits or better. (i.e. If 4 is the correct answer, 3.99999 will be marked as correct, but 2+2 will be marked as incorrect.)
                  </div>
                  ${q.schematicHtml ? `<div style="margin-top:1em"><b>Figure:</b><br><div class="ww-figure-box">${q.schematicHtml}</div></div>` : ''}
                  <div style="margin-top:1em">${inputsHtml}</div>
                  ${ansReady && q.explainEn ? `
                    <div class="alert alert-info mt-3 mb-0">
                      <div><strong>Solution:</strong> ${q.explainEn}</div>
                    </div>
                  ` : ''}
                </div></div>
              </div>
            </div>
            <div class="submit-buttons-container col-12 my-2">
              <button type="button" class="btn btn-primary mb-1" onclick="ELEC201Exam.previewAnswers('${q.id}')" ${done ? 'disabled' : ''}>Preview My Answers</button>
              <button type="button" class="btn btn-primary mb-1" onclick="ELEC201Exam.submitAnswers('${q.id}')" ${done ? 'disabled' : ''}>Submit Answers</button>
              ${IS_PRACTICE ? `<button type="button" class="btn ${st.showSol ? 'btn-secondary' : 'btn-outline-secondary'} mb-1" onclick="ELEC201Exam.toggleSolution('${q.id}')">${st.showSol ? 'Hide Answer / Solution' : 'Show Answer / Solution'}</button>` : ''}
            </div>
            <div id="score_summary" class="scoreSummary">
              <p>You have attempted this problem ${st.attempts} time${st.attempts === 1 ? '' : 's'}.<br>Your overall recorded score is ${Math.round((st.score / q.points) * 100)}% (${st.score.toFixed(2).replace(/\.?0+$/, '')} / ${q.points} pts).<br>You have unlimited attempts remaining.</p>
            </div>
          </div>
        </div>
      `;
    }

    return `
      ${renderMasthead()}
      ${renderSidebar(idx)}
      <div class="d-flex">
        <div id="content" class="container-fluid flex-grow-1 ${state.sidebarCollapsed ? 'toggle-width' : ''}">
          ${renderBreadcrumb(String(idx + 1))}
          <div aria-label="problem navigation" class="row sticky-nav" role="navigation">
            <div class="d-flex submit-buttons-container">
              <button type="button" class="btn btn-primary" onclick="ELEC201Exam.goQuestion(${idx - 1})" ${idx === 0 ? 'disabled' : ''}>Previous Problem</button>
              <button type="button" class="btn btn-primary" onclick="ELEC201Exam.goOverview()">Problem List</button>
              <button type="button" class="btn btn-primary" onclick="ELEC201Exam.goQuestion(${idx + 1})" ${idx === QUESTIONS.length - 1 ? 'disabled' : ''}>Next Problem</button>
            </div>
          </div>
          <div class="row">
            <div class="col-12">
              <h1 id="page-title" class="page-title">
                <span dir="ltr">${esc(SET_CODE)}</span>: Problem ${idx + 1}<span class="problem-sub-header d-block">(${q.points} points)</span>
              </h1>
            </div>
          </div>
          <div class="row mb-2"><div class="body col-12">${problemBody}</div></div>
          <div id="footer" role="contentinfo" class="row">
            <div class="col-lg-10">
              <div id="copyright">WeBWorK © 1996-2025 | theme: math4 | ww_version: 2.20 | pg_version 2.20 · Parallelearn</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('app-root');
    if (!root) return;
    if (!state.started) {
      root.innerHTML = renderNavbar() + renderPreExamGate();
    } else if (state.view === 'overview') {
      root.innerHTML = renderOverview();
    } else {
      root.innerHTML = renderQuestion();
    }
  }

  function boot() {
    cfg = window.EXAM_CONFIG;
    if (!cfg) {
      document.body.innerHTML = '<div style="padding:2rem;color:#dc3545;">Missing EXAM_CONFIG.</div>';
      return;
    }
    QUESTIONS = cfg.questions || [];
    IS_PRACTICE = cfg.mode === 'practice';
    ASSET_PREFIX = cfg.assetPrefix || '../../';
    SET_CODE = cfg.setCode || (IS_PRACTICE ? 'TOPHAT' : 'FINAL_EXAM');
    DURATION_MIN = cfg.durationMinutes || 150;
    DURATION_MS = DURATION_MIN * 60 * 1000;
    TOTAL_MAX_PTS = QUESTIONS.reduce((s, q) => s + (q.points || 0), 0);
    STORAGE_KEY = cfg.storageKey || 'pl_elec201_webwork_mock_1';
    state = loadLocalState();
    initSession();
  }

  document.addEventListener('click', () => {
    const m = document.getElementById('nav-user-menu');
    if (m) m.classList.remove('open');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
