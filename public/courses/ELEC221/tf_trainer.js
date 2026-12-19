(function () {
  'use strict';

  const STATE_KEY = 'pl_elec221_tf_portal_v2';
  const LANG_KEY = 'pl_elec221_tf_lang_v2';

  const CFG = Object.assign(
    {
      fixedModule: null,
      defaultPreset: 'all',
      portalUrl: './TF_Portal.html',
      coursePortalUrl: './courseportal.html',
      formulaUrl: './ELEC_221_Final_Formula_Sheet.pdf'
    },
    window.TF_PAGE_CONFIG || {}
  );

  const I18N = {
    en: {
      navPortal: 'T/F/? Portal',
      navCourse: 'Course Portal',
      navFormula: 'Formula Sheet',
      statDone: 'Answered',
      statAcc: 'Accuracy',
      statMistakes: 'Mistakes',
      statStreak: 'Streak',
      presetLabel: 'Training Mode:',
      presetAll: 'Full Bank',
      presetFinal11: 'Final Q1.1 Mock (11 Qs)',
      presetTop200: 'High-Yield 200',
      presetMistakes: 'Mistake Notebook',
      presetStarred: 'Bookmarked',
      presetUnanswered: 'Unanswered Only',
      modLabel: 'Module:',
      modAll: 'All 8 Modules',
      subtopicLabel: 'Subtopic:',
      subtopicAll: 'All Subtopics',
      levelLabel: 'Exam Level:',
      levelAll: 'All Levels',
      levelFinalReal: 'Final Real Exam',
      levelFinalSim: 'Final Simulation',
      levelMidtermSim: 'Midterm Simulation',
      searchPlaceholder: 'Search keyword / formula...',
      btnShuffle: 'Shuffle Order',
      btnShowAns: 'Show Detailed Solution',
      btnRetry: 'Clear & Retry This Item',
      btnResetView: 'Reset Current Filter',
      btnStar: 'Bookmark',
      btnStarred: 'Bookmarked',
      showOtherPrompt: 'Show Chinese Translation',
      hideOtherPrompt: 'Hide Chinese Translation',
      showOtherSol: 'Also Show Detailed Chinese Walkthrough',
      hideOtherSol: 'Hide Chinese Walkthrough',
      rationalePlaceholder: '(Optional Exam Drill) On the UBC ELEC 221 Final, 0 points are awarded without a valid mathematical reason! Draft a 1-sentence justification or counterexample before clicking T / F / ? ...',
      choiceTSub: 'True (Always Holds)',
      choiceFSub: 'False (Counterexample Exists)',
      choiceQSub: 'Insufficient Information',
      fbCorrect: 'Correct!',
      fbWrong: 'Incorrect!',
      fbRevealed: 'Solution Revealed',
      fbOfficialAns: 'Official Answer:',
      fbYouPicked: 'Your Choice:',
      solEnHeader: 'Detailed Step-by-Step Mathematical Explanation & Exam Justification',
      solZhHeader: '超詳細白話底層邏輯與陷阱拆解 (Chinese Walkthrough)',
      btnPrev: 'Previous',
      btnNext: 'Next',
      navTitle: 'Question Navigator',
      itemsUnit: 'items',
      emptyFiltered: 'No questions match the current filter (if in Mistake Notebook or Bookmarked mode, none recorded yet!).',
      mockBannerText: 'UBC ELEC 221 Final Q1.1 Simulation (11 items: +1 pt each with valid rationale, up to 10/10 + 1 bonus pt).',
      mockInstantMode: 'Instant Explanation Mode',
      mockExamMode: 'Exam Submit-At-End Mode',
      mockSubmitBtn: 'Submit & Grade All 11 Items',
      mockRedrawBtn: 'Draw New 11-Question Final Set',
      mockScoreText: 'Mock Score:',
      kbdHint: 'Keyboard Shortcuts: Press [T], [F], or [?] to answer; [Left] / [Right] arrows to navigate; [S] to bookmark.',
      confirmReset: 'Clear saved answers for the currently filtered questions?'
    },
    zh: {
      navPortal: 'T/F/? 專項大廳',
      navCourse: '課程總主頁',
      navFormula: '官方公式表',
      statDone: '已作答',
      statAcc: '正確率',
      statMistakes: '錯題數',
      statStreak: '連對',
      presetLabel: '訓練模式：',
      presetAll: '完整題庫',
      presetFinal11: 'Final Q1.1 全真抽卷 (11題)',
      presetTop200: '高頻精選 200 題',
      presetMistakes: '錯題複習本',
      presetStarred: '重點收藏夾',
      presetUnanswered: '只看未作答',
      modLabel: '知識模組：',
      modAll: '全部 8 大模組',
      subtopicLabel: '小知識點：',
      subtopicAll: '全部小知識點',
      levelLabel: '仿真層級：',
      levelAll: '全部層級',
      levelFinalReal: 'Final 歷年真題',
      levelFinalSim: 'Final 高度仿真',
      levelMidtermSim: 'Midterm 仿真',
      searchPlaceholder: '搜尋關鍵字或公式...',
      btnShuffle: '隨機洗牌',
      btnShowAns: '直接看超詳細解析',
      btnRetry: '重做本題',
      btnResetView: '重置當前篩選紀錄',
      btnStar: '收藏重點',
      btnStarred: '已收藏重點',
      showOtherPrompt: '查看英文考場原題表述',
      hideOtherPrompt: '收起英文考場原題',
      showOtherSol: '展開英文考場標準滿分寫法 (English Exam Rationale)',
      hideOtherSol: '收起英文考場寫法',
      rationalePlaceholder: '（選填考場實戰）UBC ELEC 221 期末考 T/F/? 沒寫理由一律 0 分！建議先在這裡寫下 1 句反例或公式依據，再點選下方 T / F / ? ...',
      choiceTSub: '恆真 (所有情況皆成立)',
      choiceFSub: '恆假 (必錯 / 找得出反例)',
      choiceQSub: '條件不足 (缺關鍵參數，可真可假)',
      fbCorrect: '回答正確！',
      fbWrong: '回答錯誤！',
      fbRevealed: '已展開詳細解答',
      fbOfficialAns: '標準答案：',
      fbYouPicked: '你的選擇：',
      solEnHeader: '英文考場滿分推導與標準理由 (English Step-by-Step Rationale)',
      solZhHeader: '超詳細白話底層邏輯、公式推導與陷阱拆解',
      btnPrev: '上一題',
      btnNext: '下一題',
      navTitle: '題號導航面板',
      itemsUnit: '題',
      emptyFiltered: '目前篩選條件下沒有題目（若在「錯題複習本」或「重點收藏夾」，代表目前還沒有紀錄！）。',
      mockBannerText: 'UBC ELEC 221 Final Q1.1 全真模擬卷（共 11 題：每題答對且理由正確得 1 分，滿分 10 分 + 1 分 Bonus）。',
      mockInstantMode: '逐題詳解模式',
      mockExamMode: '考場整卷交卷模式',
      mockSubmitBtn: '整卷交卷並批改 11 題',
      mockRedrawBtn: '重新抽取一套 11 題 Final 模擬卷',
      mockScoreText: '模擬卷得分：',
      kbdHint: '鍵盤快捷鍵：按 [T]、[F]、[?] 直接作答；按 [←] / [→] 切換上下題；按 [S] 收藏重點題。',
      confirmReset: '確定要清除「目前篩選範圍內」所有題目的作答紀錄嗎？'
    },
    bi: {
      navPortal: 'T/F/? 專項大廳 Portal',
      navCourse: '課程主頁 Course',
      navFormula: '公式表 Formula Sheet',
      statDone: '已作答 Done',
      statAcc: '正確率 Acc',
      statMistakes: '錯題本 Mistakes',
      statStreak: '連對 Streak',
      presetLabel: '模式 Mode：',
      presetAll: '全庫 All',
      presetFinal11: 'Final Q1.1 抽卷 (11題)',
      presetTop200: '高頻 200 題',
      presetMistakes: '錯題本 Mistakes',
      presetStarred: '收藏 Starred',
      presetUnanswered: '未答 Unanswered',
      modLabel: '模組 Module：',
      modAll: '全部 8 大模組 (All)',
      subtopicLabel: '小知識點 Subtopic：',
      subtopicAll: '全部小知識點 (All)',
      levelLabel: '層級 Level：',
      levelAll: '全部 All',
      levelFinalReal: 'Final 真題',
      levelFinalSim: 'Final 仿真',
      levelMidtermSim: 'Midterm 仿真',
      searchPlaceholder: '搜尋 Search keyword / formula...',
      btnShuffle: '洗牌 Shuffle',
      btnShowAns: '看詳解 Show Solution',
      btnRetry: '重做 Retry',
      btnResetView: '重置當前篩選 Reset',
      btnStar: '收藏 Bookmark',
      btnStarred: '已收藏 Starred',
      showOtherPrompt: '',
      hideOtherPrompt: '',
      showOtherSol: '',
      hideOtherSol: '',
      rationalePlaceholder: '（選填 Optional）Final 考場必須寫出數學理由才給分！先用 1 句話寫下公式依據或反例，再點選 T / F / ? ...',
      choiceTSub: 'True (恆真 / 無例外)',
      choiceFSub: 'False (恆假 / 存在反例)',
      choiceQSub: 'Insufficient Info (條件不足)',
      fbCorrect: '正確 Correct!',
      fbWrong: '錯誤 Incorrect!',
      fbRevealed: '解答預覽 Solution Revealed',
      fbOfficialAns: '標準答案 Official:',
      fbYouPicked: '你的選擇 Yours:',
      solEnHeader: 'English Step-by-Step Mathematical Justification & Exam Wording',
      solZhHeader: '中文超詳細底層邏輯、公式推導與陷阱拆解',
      btnPrev: '上一題 Prev',
      btnNext: '下一題 Next',
      navTitle: '題號導航 Navigator',
      itemsUnit: '題',
      emptyFiltered: '目前篩選條件下沒有題目 / No matching questions in current filter.',
      mockBannerText: 'Final Q1.1 全真模擬 (11 Items: 10 pts + 1 bonus pt; emphasizes Part 2 & high-trap boundary conditions).',
      mockInstantMode: '逐題詳解 Instant',
      mockExamMode: '整卷批改 Submit-All',
      mockSubmitBtn: '交卷批改 Submit All 11',
      mockRedrawBtn: '重抽一卷 New 11-Q Set',
      mockScoreText: '得分 Score:',
      kbdHint: '快捷鍵 Shortcuts: [T] / [F] / [?] 作答 · [←] / [→] 換題 · [S] 收藏重點',
      confirmReset: '確定要清除「目前篩選範圍內」題目的作答紀錄嗎？ / Reset answers in current filter?'
    }
  };

  function getModules() {
    const mods = (window.ELEC221_MODULES || []).slice().sort((a, b) => (a.number || 0) - (b.number || 0));
    return mods;
  }

  function escapeHtmlPreserveTags(str) {
    return String(str || '');
  }

  // Split explanation into clean structured blocks without breaking $...$ or $$...$$ math
  function splitOutsideMath(text) {
    const s = String(text || '').trim();
    if (!s) return [];

    // First check for Chinese bracket headers like 【陷阱拆解】 or English headers like [Trap] / [Step 1]
    const tagRegex = /(【[^】]{2,14}】|\[(?:Trap|Decoy|Logic|Derivation|Proof|Counterexample|Math|Exam Rule|Key Rule|Takeaway|Exam Justification|Official Exam Justification|Verdict|Step\s*\d+)[^\]]*\])/g;
    if (tagRegex.test(s)) {
      const parts = [];
      let lastIndex = 0;
      let currentTag = '';
      tagRegex.lastIndex = 0;
      let m;
      while ((m = tagRegex.exec(s)) !== null) {
        const before = s.slice(lastIndex, m.index).trim();
        if (before || currentTag) {
          parts.push({ tag: currentTag, body: before });
        }
        currentTag = m[1];
        lastIndex = m.index + m[1].length;
      }
      const tail = s.slice(lastIndex).trim();
      if (tail || currentTag) {
        parts.push({ tag: currentTag, body: tail });
      }
      return parts.filter(p => p.tag || p.body);
    }

    // Otherwise split into sentence groups outside $...$ math delimiters so long paragraphs become digestible steps
    const sentences = [];
    let buf = '';
    let inMath = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '$' && s[i - 1] !== '\\') {
        if (s[i + 1] === '$') {
          buf += '$$';
          i++;
          inMath = !inMath;
          continue;
        }
        inMath = !inMath;
      }
      buf += ch;
      if (!inMath && (ch === '。' || ch === '；' || (ch === '.' && s[i + 1] === ' ' && /[A-Z0-9(\[]/.test(s[i + 2] || '')))) {
        if (buf.trim().length >= 48) {
          sentences.push({ tag: '', body: buf.trim() });
          buf = '';
        }
      }
    }
    if (buf.trim()) {
      if (sentences.length > 0 && buf.trim().length < 35) {
        sentences[sentences.length - 1].body += ' ' + buf.trim();
      } else {
        sentences.push({ tag: '', body: buf.trim() });
      }
    }
    return sentences;
  }

  function classifyTag(tag) {
    const t = String(tag || '').toLowerCase();
    if (/陷阱|誤區|易錯|反例|trap|decoy|counterexample|pitfall|why not/.test(t)) return 'step-trap';
    if (/口訣|秒殺|結論|考場|滿分|rule|takeaway|exam|verdict|shortcut/.test(t)) return 'step-rule';
    return 'step-logic';
  }

  function formatDetailedExplanation(rawText) {
    const blocks = splitOutsideMath(rawText);
    if (!blocks.length) return '<div class="sol-step-block step-logic">-</div>';
    return blocks
      .map((b) => {
        const cls = b.tag ? classifyTag(b.tag) : 'step-logic';
        const tagHtml = b.tag ? `<span class="sol-tag">${escapeHtmlPreserveTags(b.tag)}</span>` : '';
        const bodyHtml = escapeHtmlPreserveTags(b.body).replace(/^[:：\s]+/, '');
        return `<div class="sol-step-block ${cls}">${tagHtml}${bodyHtml}</div>`;
      })
      .join('');
  }

  function describeAnswerLabel(ans, lang) {
    if (lang === 'en') {
      if (ans === 'T') return 'T — True (Holds in all valid cases)';
      if (ans === 'F') return 'F — False (Fails / Counterexample exists)';
      return '? — Insufficient Information (Depends on unspecified information)';
    }
    if (lang === 'zh') {
      if (ans === 'T') return 'T — 恆真（在題目條件下永遠成立）';
      if (ans === 'F') return 'F — 恆假（推導必錯，或能舉出至少一個反例）';
      return '? — 條件不足（缺少關鍵參數或邊界條件，可能為真也可能為假）';
    }
    if (ans === 'T') return 'T — True (恆真)';
    if (ans === 'F') return 'F — False (恆假 / 存在反例)';
    return '? — Insufficient Information (條件不足)';
  }

  function levelBadgeClass(level) {
    const lv = String(level || '');
    if (lv.includes('真題') || lv.toLowerCase().includes('real')) return 'badge-final-real';
    if (lv.toLowerCase().includes('midterm')) return 'badge-midterm-sim';
    return 'badge-final-sim';
  }

  function translateLevel(level, lang) {
    const lv = String(level || '');
    const isReal = lv.includes('真題') || lv.toLowerCase().includes('real');
    const isMid = lv.toLowerCase().includes('midterm');
    if (lang === 'en') {
      if (isReal) return '2024 Final Verbatim';
      if (isMid) return 'Midterm Simulation';
      return 'Final Simulation';
    }
    if (lang === 'zh') {
      if (isReal) return 'Final 歷年真題';
      if (isMid) return 'Midterm 仿真';
      return 'Final 高度仿真';
    }
    if (isReal) return 'Final 真題 (Real)';
    if (isMid) return 'Midterm 仿真';
    return 'Final 仿真';
  }

  function pickCurated200(allQuestions) {
    // Deterministic curated 200: all Final Real items + top Final Sim items distributed evenly across 8 modules (~25/module)
    const byMod = {};
    allQuestions.forEach((q) => {
      byMod[q.module] = byMod[q.module] || [];
      byMod[q.module].push(q);
    });
    const modIds = Object.keys(byMod).sort();
    const picked = [];
    const quota = Math.ceil(200 / Math.max(modIds.length, 1));
    modIds.forEach((mid) => {
      const list = byMod[mid].slice().sort((a, b) => {
        const score = (x) => (String(x.level).includes('真題') ? 0 : String(x.level).includes('Final') ? 1 : 2);
        return score(a) - score(b);
      });
      // Stride evenly through Final items so every subtopic in the module is represented
      const reals = list.filter((q) => String(q.level).includes('真題'));
      const rest = list.filter((q) => !String(q.level).includes('真題'));
      const modPick = reals.slice(0, quota);
      const needed = quota - modPick.length;
      if (needed > 0 && rest.length > 0) {
        const step = rest.length / needed;
        const used = new Set(modPick.map((x) => x.id));
        for (let i = 0; i < needed; i++) {
          const candidate = rest[Math.min(Math.floor(i * step), rest.length - 1)];
          if (candidate && !used.has(candidate.id)) {
            modPick.push(candidate);
            used.add(candidate.id);
          }
        }
        for (const r of rest) {
          if (modPick.length >= quota) break;
          if (!used.has(r.id)) {
            modPick.push(r);
            used.add(r.id);
          }
        }
      }
      picked.push(...modPick);
    });
    return picked.slice(0, 200).map((q) => q.id);
  }

  function drawFinal11Set(allQuestions) {
    // Replicates UBC ELEC 221 Final Q1.1 distribution:
    // ~4 items from Part 1 (mod1-mod4) and ~7 items from Part 2 (mod5-mod8), prioritizing Final Real & Final Sim, with ~2-3 '?' items
    const eligible = allQuestions.filter((q) => !String(q.level).toLowerCase().includes('midterm'));
    const pool = eligible.length >= 20 ? eligible : allQuestions;
    const part1 = pool.filter((q) => ['mod1', 'mod2', 'mod3', 'mod4'].includes(q.module));
    const part2 = pool.filter((q) => ['mod5', 'mod6', 'mod7', 'mod8'].includes(q.module));

    function sampleRandom(arr, k, excludeSet) {
      const copy = arr.filter((x) => !excludeSet.has(x.id));
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, k);
    }

    const chosenIds = new Set();
    const p1Pick = sampleRandom(part1, 4, chosenIds);
    p1Pick.forEach((q) => chosenIds.add(q.id));
    const p2Pick = sampleRandom(part2, 7, chosenIds);
    p2Pick.forEach((q) => chosenIds.add(q.id));

    let combined = [...p1Pick, ...p2Pick];
    if (combined.length < 11) {
      const extra = sampleRandom(pool, 11 - combined.length, chosenIds);
      combined.push(...extra);
    }
    // Shuffle the 11 items
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined.slice(0, 11).map((q) => q.id);
  }

  function initTrainer() {
    const modules = getModules();
    const allQuestions = [];
    const modById = {};
    modules.forEach((m) => {
      modById[m.id] = m;
      (m.questions || []).forEach((q) => {
        allQuestions.push(q);
      });
    });

    const byId = {};
    allQuestions.forEach((q) => {
      byId[q.id] = q;
    });

    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    const urlMod = params.get('mod');
    const urlPreset = params.get('preset');
    const urlSubtopic = params.get('subtopic');

    let lang = localStorage.getItem(LANG_KEY) || 'bi';
    if (urlLang && ['en', 'zh', 'bi'].includes(urlLang)) {
      lang = urlLang;
      try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    }

    let persisted = {
      answers: {},
      rationales: {},
      starred: {},
      revealed: {},
      streak: 0,
      final11Ids: [],
      mockExamMode: false,
      mockSubmitted: false,
      mockChoices: {}
    };

    try {
      const raw = JSON.parse(localStorage.getItem(STATE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        persisted = Object.assign(persisted, raw);
      }
    } catch (_) {}

    const curated200Set = new Set(pickCurated200(allQuestions));
    if (!Array.isArray(persisted.final11Ids) || persisted.final11Ids.length === 0) {
      persisted.final11Ids = drawFinal11Set(allQuestions);
    }

    let view = {
      preset: urlPreset || CFG.defaultPreset || 'all',
      module: CFG.fixedModule || urlMod || 'ALL',
      subtopic: urlSubtopic || 'ALL',
      level: 'ALL',
      search: '',
      shuffledIds: null,
      currentIdx: 0,
      peekOtherPrompt: false,
      peekOtherSol: false
    };

    function savePersisted() {
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify(persisted));
      } catch (_) {}
    }

    function setLang(newLang) {
      lang = newLang;
      try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
      view.peekOtherPrompt = false;
      view.peekOtherSol = false;
      renderAll();
    }

    function getBasePool() {
      let list = allQuestions;
      if (CFG.fixedModule) {
        list = list.filter((q) => q.module === CFG.fixedModule);
      } else if (view.module !== 'ALL') {
        list = list.filter((q) => q.module === view.module);
      }

      if (view.preset === 'final11') {
        const validIds = persisted.final11Ids.filter((id) => byId[id]);
        if (validIds.length === 0) {
          persisted.final11Ids = drawFinal11Set(allQuestions);
          savePersisted();
        }
        return persisted.final11Ids.map((id) => byId[id]).filter(Boolean);
      }

      if (view.preset === 'top200') {
        list = list.filter((q) => curated200Set.has(q.id));
      } else if (view.preset === 'mistakes') {
        list = list.filter((q) => {
          const ua = persisted.answers[q.id];
          return ua && ua !== q.ans;
        });
      } else if (view.preset === 'starred') {
        list = list.filter((q) => Boolean(persisted.starred[q.id]));
      } else if (view.preset === 'unanswered') {
        list = list.filter((q) => !persisted.answers[q.id]);
      }

      if (view.subtopic !== 'ALL') {
        list = list.filter((q) => q.subtopic === view.subtopic);
      }

      if (view.level !== 'ALL') {
        list = list.filter((q) => {
          const lv = String(q.level || '');
          if (view.level === 'FINAL_REAL') return lv.includes('真題') || lv.toLowerCase().includes('real');
          if (view.level === 'MIDTERM_SIM') return lv.toLowerCase().includes('midterm');
          if (view.level === 'FINAL_SIM') return !lv.includes('真題') && !lv.toLowerCase().includes('midterm');
          return true;
        });
      }

      if (view.search.trim()) {
        const term = view.search.trim().toLowerCase();
        list = list.filter((q) =>
          String(q.id).toLowerCase().includes(term) ||
          String(q.q).toLowerCase().includes(term) ||
          String(q.q_zh).toLowerCase().includes(term) ||
          String(q.subtopic).toLowerCase().includes(term) ||
          String(q.rationale).toLowerCase().includes(term) ||
          String(q.rationale_zh).toLowerCase().includes(term)
        );
      }

      if (Array.isArray(view.shuffledIds)) {
        const allowed = new Set(list.map((q) => q.id));
        const ordered = view.shuffledIds.filter((id) => allowed.has(id)).map((id) => byId[id]);
        const seen = new Set(ordered.map((q) => q.id));
        list.forEach((q) => {
          if (!seen.has(q.id)) ordered.push(q);
        });
        return ordered;
      }

      return list;
    }

    function getSubtopicsForCurrentModule() {
      let scope = allQuestions;
      const activeMod = CFG.fixedModule || view.module;
      if (activeMod !== 'ALL') {
        scope = scope.filter((q) => q.module === activeMod);
      }
      const counts = new Map();
      scope.forEach((q) => {
        if (!q.subtopic) return;
        counts.set(q.subtopic, (counts.get(q.subtopic) || 0) + 1);
      });
      return Array.from(counts.entries());
    }

    function renderMath(el) {
      if (el && window.renderMathInElement) {
        window.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      }
    }

    function buildShell() {
      const root = document.getElementById('tf-app-root');
      if (!root) return;
      root.innerHTML = `
        <nav class="pl-navbar">
          <div class="pl-nav-left">
            <a class="pl-brand" href="/dashboard.html">ParallelLearn</a>
            <a class="pl-nav-link active" id="nav-tf-portal" href="${CFG.portalUrl}">T/F/? Portal</a>
            <a class="pl-nav-link" id="nav-course-portal" href="${CFG.coursePortalUrl}">ELEC 221</a>
            <a class="pl-nav-link" id="nav-formula" href="${CFG.formulaUrl}" target="_blank" rel="noopener">Formula Sheet</a>
          </div>
          <div class="pl-nav-right">
            <div class="lang-switch-group" role="group" aria-label="Language Mode">
              <button type="button" class="lang-switch-btn" data-lang="en">EN English</button>
              <button type="button" class="lang-switch-btn" data-lang="zh">中文精講</button>
              <button type="button" class="lang-switch-btn" data-lang="bi">雙語 Bilingual</button>
            </div>
          </div>
        </nav>

        <div class="container">
          <div class="hero-card">
            <div>
              <h1 class="hero-title" id="hero-title"></h1>
              <p class="hero-sub" id="hero-sub"></p>
            </div>
            <div class="stats-row">
              <div class="stat-pill"><span class="stat-val" id="stat-done">0</span><span class="stat-lbl" id="lbl-done"></span></div>
              <div class="stat-pill"><span class="stat-val" id="stat-acc">0%</span><span class="stat-lbl" id="lbl-acc"></span></div>
              <div class="stat-pill"><span class="stat-val" id="stat-mistakes">0</span><span class="stat-lbl" id="lbl-mistakes"></span></div>
              <div class="stat-pill"><span class="stat-val" id="stat-streak">0</span><span class="stat-lbl" id="lbl-streak"></span></div>
            </div>
          </div>

          <div class="toolbar">
            <div class="filter-row" id="row-presets"></div>
            <div class="filter-row" id="row-modules"></div>
            <div class="filter-row" id="row-subtopics"></div>
            <div class="filter-row" id="row-levels-actions"></div>
          </div>

          <div id="mock-banner-wrap"></div>

          <div class="main-grid">
            <div class="question-card" id="question-card">
              <div class="q-meta" id="q-meta"></div>
              <div class="q-prompt-primary" id="q-primary"></div>
              <div id="q-secondary-wrap"></div>

              <textarea class="rationale-input" id="user-rationale"></textarea>

              <div class="choice-grid" id="choice-grid">
                <button type="button" class="choice-btn" data-ans="T">T <span class="sub" id="sub-t"></span></button>
                <button type="button" class="choice-btn" data-ans="F">F <span class="sub" id="sub-f"></span></button>
                <button type="button" class="choice-btn" data-ans="?">? <span class="sub" id="sub-q"></span></button>
              </div>

              <div class="filter-row" id="inline-action-row" style="justify-content:flex-end;"></div>

              <div class="feedback-box" id="feedback-box"></div>

              <div class="nav-footer">
                <button type="button" class="btn" id="btn-prev"></button>
                <span style="font-size:0.86rem;color:var(--muted);font-weight:600;" id="pos-indicator">0 / 0</span>
                <button type="button" class="btn" id="btn-next"></button>
              </div>
            </div>

            <div class="sidebar-card">
              <div class="sidebar-title">
                <span id="nav-panel-title"></span>
                <span style="font-size:0.78rem;color:var(--muted);" id="filtered-count"></span>
              </div>
              <div class="q-grid" id="q-grid"></div>
              <div class="kbd-hint" id="kbd-hint"></div>
            </div>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.onclick = () => setLang(btn.dataset.lang);
      });

      document.getElementById('btn-prev').onclick = () => {
        view.currentIdx--;
        view.peekOtherPrompt = false;
        view.peekOtherSol = false;
        renderQuestionAndGrid();
      };
      document.getElementById('btn-next').onclick = () => {
        view.currentIdx++;
        view.peekOtherPrompt = false;
        view.peekOtherSol = false;
        renderQuestionAndGrid();
      };

      document.addEventListener('keydown', (e) => {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
        if (e.key === 'ArrowRight') {
          view.currentIdx++;
          view.peekOtherPrompt = false;
          view.peekOtherSol = false;
          renderQuestionAndGrid();
        } else if (e.key === 'ArrowLeft') {
          view.currentIdx--;
          view.peekOtherPrompt = false;
          view.peekOtherSol = false;
          renderQuestionAndGrid();
        } else if (e.key.toUpperCase() === 'T') {
          document.querySelector('.choice-btn[data-ans="T"]')?.click();
        } else if (e.key.toUpperCase() === 'F') {
          document.querySelector('.choice-btn[data-ans="F"]')?.click();
        } else if (e.key === '?') {
          document.querySelector('.choice-btn[data-ans="?"]')?.click();
        } else if (e.key.toUpperCase() === 'S') {
          document.getElementById('btn-star-current')?.click();
        }
      });
    }

    function renderHeaderAndStats() {
      const t = I18N[lang];
      document.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
      });

      document.getElementById('nav-tf-portal').textContent = t.navPortal;
      document.getElementById('nav-course-portal').textContent = t.navCourse;
      document.getElementById('nav-formula').textContent = t.navFormula;

      const fixedModObj = CFG.fixedModule ? modById[CFG.fixedModule] : null;
      if (fixedModObj) {
        const cleanZh = String(fixedModObj.title || '').replace(/^模組[一二三四五六七八九十\d]+[：:\s]*/, '');
        const cleanEn = String(fixedModObj.titleEn || '').replace(/^Module\s*\d+[：:\s]*/i, '');
        if (lang === 'en') {
          document.getElementById('hero-title').textContent = `Module ${fixedModObj.number}: ${cleanEn} (${fixedModObj.chapters})`;
          document.getElementById('hero-sub').textContent = `${fixedModObj.questions.length} Final & Midterm-Style T/F/? Statements — Categorized by Subtopic with Detailed Step-by-Step Mathematical Explanations`;
        } else if (lang === 'zh') {
          document.getElementById('hero-title').textContent = `專項模組 ${fixedModObj.number}：${cleanZh}（${fixedModObj.chapters}）`;
          document.getElementById('hero-sub').textContent = `本模組共 ${fixedModObj.questions.length} 道高仿真 T / F / ? 概念辨析題 — 按小知識點精細分類，每題配備超詳細底層推導與陷阱拆解`;
        } else {
          document.getElementById('hero-title').textContent = `模組 ${fixedModObj.number}：${cleanZh} | ${cleanEn}`;
          document.getElementById('hero-sub').textContent = `${fixedModObj.chapters} · 共 ${fixedModObj.questions.length} 題 Final/Midterm 高度仿真 T/F/? 辨析 — 支援小知識點篩選與中英超詳細解析`;
        }
      } else {
        if (lang === 'en') {
          document.getElementById('hero-title').textContent = `ELEC 221 — Master T / F / ? Specialized Training System (${allQuestions.length} Questions)`;
          document.getElementById('hero-sub').textContent = '8 Core Modules (85+ items each) strictly modeled on Prof. Olivia Di Matteo\'s Final Q1.1 & Midterm logic with comprehensive step-by-step explanations.';
        } else if (lang === 'zh') {
          document.getElementById('hero-title').textContent = `ELEC 221 — T / F / ? 期末滿分專項訓練總庫（共 ${allQuestions.length} 題）`;
          document.getElementById('hero-sub').textContent = '嚴格對標 Olivia Di Matteo 教授 Final Q1.1 出題基因：8 大模組（每模組 85+ 題）、小知識點精準篩選、11 題全真抽卷與零跳步詳細解析';
        } else {
          document.getElementById('hero-title').textContent = `ELEC 221 — T / F / ? 模組化專項訓練總庫 (${allQuestions.length} Questions)`;
          document.getElementById('hero-sub').textContent = '對標 Final Q1.1 與 Midterm 出題邏輯：8 大知識模組（每模組 85+ 題）· 小知識點分類篩選 · 中英雙語超詳細推導解析';
        }
      }

      const scopePool = fixedModObj ? fixedModObj.questions : allQuestions;
      const scopeIds = new Set(scopePool.map((q) => q.id));
      const answeredInScope = Object.keys(persisted.answers).filter((id) => scopeIds.has(id));
      const correctInScope = answeredInScope.filter((id) => persisted.answers[id] === byId[id]?.ans);
      const mistakesInScope = answeredInScope.length - correctInScope.length;

      document.getElementById('stat-done').textContent = `${answeredInScope.length} / ${scopePool.length}`;
      document.getElementById('stat-acc').textContent = answeredInScope.length
        ? `${Math.round((correctInScope.length / answeredInScope.length) * 100)}%`
        : '0%';
      document.getElementById('stat-mistakes').textContent = String(mistakesInScope);
      document.getElementById('stat-streak').textContent = String(persisted.streak || 0);

      document.getElementById('lbl-done').textContent = t.statDone;
      document.getElementById('lbl-acc').textContent = t.statAcc;
      document.getElementById('lbl-mistakes').textContent = t.statMistakes;
      document.getElementById('lbl-streak').textContent = t.statStreak;
      document.getElementById('sub-t').textContent = t.choiceTSub;
      document.getElementById('sub-f').textContent = t.choiceFSub;
      document.getElementById('sub-q').textContent = t.choiceQSub;
      document.getElementById('btn-prev').textContent = `← ${t.btnPrev}`;
      document.getElementById('btn-next').textContent = `${t.btnNext} →`;
      document.getElementById('nav-panel-title').textContent = t.navTitle;
      document.getElementById('kbd-hint').textContent = t.kbdHint;
      document.getElementById('user-rationale').placeholder = t.rationalePlaceholder;
    }

    function renderToolbar() {
      const t = I18N[lang];
      const fixedModObj = CFG.fixedModule ? modById[CFG.fixedModule] : null;
      const scopePool = fixedModObj ? fixedModObj.questions : allQuestions;
      const mistakeCount = scopePool.filter((q) => persisted.answers[q.id] && persisted.answers[q.id] !== q.ans).length;
      const starCount = scopePool.filter((q) => persisted.starred[q.id]).length;

      // Row 1: Presets
      const rowPresets = document.getElementById('row-presets');
      const presets = [
        { id: 'all', label: `${t.presetAll} (${scopePool.length})` }
      ];
      if (!CFG.fixedModule) {
        presets.push({ id: 'final11', label: t.presetFinal11, accent: true });
        presets.push({ id: 'top200', label: t.presetTop200 });
      }
      presets.push({ id: 'unanswered', label: t.presetUnanswered });
      presets.push({ id: 'mistakes', label: `${t.presetMistakes} (${mistakeCount})` });
      presets.push({ id: 'starred', label: `${t.presetStarred} (${starCount})` });

      rowPresets.innerHTML = `<span class="filter-label">${t.presetLabel}</span>`;
      presets.forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm' + (p.accent ? ' btn-accent' : '') + (view.preset === p.id ? ' active' : '');
        b.textContent = p.label;
        b.onclick = () => {
          view.preset = p.id;
          view.currentIdx = 0;
          renderAll();
        };
        rowPresets.appendChild(b);
      });

      // If fixedModule page, add quick links back to Portal + Prev/Next Module
      if (fixedModObj) {
        const spacer = document.createElement('span');
        spacer.style.flex = '1';
        rowPresets.appendChild(spacer);

        const modIdx = modules.findIndex((m) => m.id === fixedModObj.id);
        const fileMap = {
          mod1: '01_Signals_and_System_Properties.html',
          mod2: '02_LTI_Systems_and_Convolution.html',
          mod3: '03_CTFS_DTFS_and_Basic_Filters.html',
          mod4: '04_CTFT_Bode_Plots_and_ODEs.html',
          mod5: '05_DTFT_and_Difference_Equations.html',
          mod6: '06_Sampling_Aliasing_and_Multirate.html',
          mod7: '07_Modulation_AM_SSB_FDM_TDM.html',
          mod8: '08_Laplace_z_Transform_and_Feedback.html'
        };
        if (modIdx > 0) {
          const prevM = modules[modIdx - 1];
          const a = document.createElement('a');
          a.className = 'btn btn-sm';
          a.href = `./${fileMap[prevM.id]}`;
          a.textContent = `← M${prevM.number}`;
          rowPresets.appendChild(a);
        }
        if (modIdx >= 0 && modIdx < modules.length - 1) {
          const nextM = modules[modIdx + 1];
          const a = document.createElement('a');
          a.className = 'btn btn-sm';
          a.href = `./${fileMap[nextM.id]}`;
          a.textContent = `M${nextM.number} →`;
          rowPresets.appendChild(a);
        }
      }

      // Row 2: Modules (hidden on fixedModule pages or when in final11 mode)
      const rowModules = document.getElementById('row-modules');
      if (CFG.fixedModule || view.preset === 'final11') {
        rowModules.style.display = 'none';
      } else {
        rowModules.style.display = 'flex';
        rowModules.innerHTML = `<span class="filter-label">${t.modLabel}</span>`;
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.className = 'btn btn-sm' + (view.module === 'ALL' ? ' active' : '');
        allBtn.textContent = t.modAll;
        allBtn.onclick = () => {
          view.module = 'ALL';
          view.subtopic = 'ALL';
          view.currentIdx = 0;
          renderAll();
        };
        rowModules.appendChild(allBtn);

        modules.forEach((m) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn btn-sm' + (view.module === m.id ? ' active' : '');
          const cZh = String(m.title || '').replace(/^模組[一二三四五六七八九十\d]+[：:\s]*/, '');
          const cEn = String(m.titleEn || '').replace(/^Module\s*\d+[：:\s]*/i, '');
          const shortTitle = lang === 'en' ? `M${m.number}: ${cEn}` : `M${m.number}: ${cZh}`;
          b.textContent = `${shortTitle} (${m.questions.length})`;
          b.onclick = () => {
            view.module = m.id;
            view.subtopic = 'ALL';
            view.currentIdx = 0;
            renderAll();
          };
          rowModules.appendChild(b);
        });
      }

      // Row 3: Subtopics
      const rowSubtopics = document.getElementById('row-subtopics');
      if (view.preset === 'final11') {
        rowSubtopics.style.display = 'none';
      } else {
        rowSubtopics.style.display = 'flex';
        const subtopics = getSubtopicsForCurrentModule();
        rowSubtopics.innerHTML = `<span class="filter-label">${t.subtopicLabel}</span>`;
        if (subtopics.length <= 14) {
          const allSub = document.createElement('button');
          allSub.type = 'button';
          allSub.className = 'btn btn-sm' + (view.subtopic === 'ALL' ? ' active' : '');
          allSub.textContent = t.subtopicAll;
          allSub.onclick = () => {
            view.subtopic = 'ALL';
            view.currentIdx = 0;
            renderAll();
          };
          rowSubtopics.appendChild(allSub);

          subtopics.forEach(([stName, cnt]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'btn btn-sm' + (view.subtopic === stName ? ' active' : '');
            b.textContent = `${stName} (${cnt})`;
            b.onclick = () => {
              view.subtopic = stName;
              view.currentIdx = 0;
              renderAll();
            };
            rowSubtopics.appendChild(b);
          });
        } else {
          const sel = document.createElement('select');
          sel.className = 'select-input';
          const optAll = document.createElement('option');
          optAll.value = 'ALL';
          optAll.textContent = `${t.subtopicAll} (${subtopics.length})`;
          sel.appendChild(optAll);
          subtopics.forEach(([stName, cnt]) => {
            const opt = document.createElement('option');
            opt.value = stName;
            opt.textContent = `${stName} (${cnt})`;
            if (view.subtopic === stName) opt.selected = true;
            sel.appendChild(opt);
          });
          sel.onchange = () => {
            view.subtopic = sel.value;
            view.currentIdx = 0;
            renderAll();
          };
          rowSubtopics.appendChild(sel);
        }
      }

      // Row 4: Exam Level + Search + Shuffle + Reset
      const rowLA = document.getElementById('row-levels-actions');
      rowLA.innerHTML = `<span class="filter-label">${t.levelLabel}</span>`;
      const levels = [
        { id: 'ALL', label: t.levelAll },
        { id: 'FINAL_REAL', label: t.levelFinalReal },
        { id: 'FINAL_SIM', label: t.levelFinalSim },
        { id: 'MIDTERM_SIM', label: t.levelMidtermSim }
      ];
      levels.forEach((lv) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm' + (view.level === lv.id ? ' active' : '');
        b.disabled = view.preset === 'final11';
        b.textContent = lv.label;
        b.onclick = () => {
          view.level = lv.id;
          view.currentIdx = 0;
          renderAll();
        };
        rowLA.appendChild(b);
      });

      const spacer = document.createElement('span');
      spacer.style.flex = '1';
      rowLA.appendChild(spacer);

      const searchIn = document.createElement('input');
      searchIn.type = 'search';
      searchIn.className = 'search-input';
      searchIn.placeholder = t.searchPlaceholder;
      searchIn.value = view.search;
      searchIn.oninput = () => {
        view.search = searchIn.value;
        view.currentIdx = 0;
        renderQuestionAndGrid();
      };
      rowLA.appendChild(searchIn);

      const btnShuf = document.createElement('button');
      btnShuf.type = 'button';
      btnShuf.className = 'btn btn-sm';
      btnShuf.textContent = t.btnShuffle;
      btnShuf.onclick = () => {
        const current = getBasePool().map((q) => q.id);
        for (let i = current.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [current[i], current[j]] = [current[j], current[i]];
        }
        view.shuffledIds = current;
        view.currentIdx = 0;
        renderQuestionAndGrid();
      };
      rowLA.appendChild(btnShuf);

      const btnReset = document.createElement('button');
      btnReset.type = 'button';
      btnReset.className = 'btn btn-sm btn-danger';
      btnReset.textContent = t.btnResetView;
      btnReset.onclick = () => {
        if (!confirm(t.confirmReset)) return;
        const current = getBasePool();
        current.forEach((q) => {
          delete persisted.answers[q.id];
          delete persisted.revealed[q.id];
        });
        persisted.streak = 0;
        savePersisted();
        renderAll();
      };
      rowLA.appendChild(btnReset);
    }

    function renderMockBanner() {
      const wrap = document.getElementById('mock-banner-wrap');
      if (view.preset !== 'final11') {
        wrap.innerHTML = '';
        return;
      }
      const t = I18N[lang];
      const setList = persisted.final11Ids.map((id) => byId[id]).filter(Boolean);
      let scoreSummary = '';
      if (persisted.mockExamMode && persisted.mockSubmitted) {
        const rawCorrect = setList.filter((q) => persisted.mockChoices[q.id] === q.ans).length;
        scoreSummary = `<strong>${t.mockScoreText} ${rawCorrect} / 10 pts</strong> (${rawCorrect}/11 correct)`;
      } else if (!persisted.mockExamMode) {
        const rawCorrect = setList.filter((q) => persisted.answers[q.id] === q.ans).length;
        const done = setList.filter((q) => persisted.answers[q.id]).length;
        scoreSummary = `<strong>${t.mockScoreText} ${rawCorrect} / 10 pts</strong> (${done}/11 answered)`;
      }

      wrap.innerHTML = `
        <div class="mock-banner">
          <div>
            <div>${t.mockBannerText}</div>
            ${scoreSummary ? `<div style="margin-top:0.25rem;">${scoreSummary}</div>` : ''}
          </div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${!persisted.mockExamMode ? 'active' : ''}" id="btn-mock-instant">${t.mockInstantMode}</button>
            <button type="button" class="btn btn-sm ${persisted.mockExamMode ? 'active' : ''}" id="btn-mock-exam">${t.mockExamMode}</button>
            ${persisted.mockExamMode && !persisted.mockSubmitted ? `<button type="button" class="btn btn-sm btn-accent active" id="btn-mock-submit">${t.mockSubmitBtn}</button>` : ''}
            <button type="button" class="btn btn-sm" id="btn-mock-redraw">${t.mockRedrawBtn}</button>
          </div>
        </div>
      `;

      document.getElementById('btn-mock-instant').onclick = () => {
        persisted.mockExamMode = false;
        savePersisted();
        renderAll();
      };
      document.getElementById('btn-mock-exam').onclick = () => {
        persisted.mockExamMode = true;
        persisted.mockSubmitted = false;
        persisted.mockChoices = {};
        savePersisted();
        renderAll();
      };
      const subBtn = document.getElementById('btn-mock-submit');
      if (subBtn) {
        subBtn.onclick = () => {
          persisted.mockSubmitted = true;
          Object.keys(persisted.mockChoices).forEach((qid) => {
            persisted.answers[qid] = persisted.mockChoices[qid];
          });
          savePersisted();
          renderAll();
        };
      }
      document.getElementById('btn-mock-redraw').onclick = () => {
        persisted.final11Ids = drawFinal11Set(allQuestions);
        persisted.mockSubmitted = false;
        persisted.mockChoices = {};
        view.currentIdx = 0;
        savePersisted();
        renderAll();
      };
    }

    function renderQuestionAndGrid() {
      const t = I18N[lang];
      const list = getBasePool();
      document.getElementById('filtered-count').textContent = `${list.length} ${t.itemsUnit}`;

      const grid = document.getElementById('q-grid');
      grid.innerHTML = '';

      if (list.length === 0) {
        document.getElementById('q-meta').innerHTML = '';
        document.getElementById('q-primary').textContent = t.emptyFiltered;
        document.getElementById('q-secondary-wrap').innerHTML = '';
        document.getElementById('inline-action-row').innerHTML = '';
        document.getElementById('feedback-box').className = 'feedback-box';
        document.getElementById('pos-indicator').textContent = '0 / 0';
        return;
      }

      if (view.currentIdx >= list.length) view.currentIdx = 0;
      if (view.currentIdx < 0) view.currentIdx = list.length - 1;

      const isDeferredExam = view.preset === 'final11' && persisted.mockExamMode && !persisted.mockSubmitted;

      list.forEach((item, idx) => {
        const tile = document.createElement('div');
        let statusCls = '';
        if (isDeferredExam) {
          if (persisted.mockChoices[item.id]) statusCls = ' pending';
        } else {
          const a = persisted.answers[item.id];
          if (a) statusCls = a === item.ans ? ' ok' : ' bad';
        }
        tile.className = 'q-tile' + (idx === view.currentIdx ? ' current' : '') + statusCls;
        tile.textContent = item.id;
        tile.title = `${item.id} · ${item.subtopic || item.chapter}`;
        tile.onclick = () => {
          view.currentIdx = idx;
          view.peekOtherPrompt = false;
          view.peekOtherSol = false;
          renderQuestionAndGrid();
        };
        grid.appendChild(tile);
      });

      const q = list[view.currentIdx];
      const modObj = modById[q.module];
      const ua = isDeferredExam
        ? persisted.mockChoices[q.id]
        : (view.preset === 'final11' && persisted.mockExamMode && persisted.mockSubmitted
            ? (persisted.mockChoices[q.id] || persisted.answers[q.id])
            : persisted.answers[q.id]);
      const isRevealed = !isDeferredExam && (Boolean(ua) || Boolean(persisted.revealed[q.id]));

      // Meta badges + Star button
      const modTagText = modObj
        ? (lang === 'en'
            ? `M${modObj.number}: ${String(modObj.titleEn || '').replace(/^Module\s*\d+[：:\s]*/i, '')}`
            : `M${modObj.number}: ${String(modObj.title || '').replace(/^模組[一二三四五六七八九十\d]+[：:\s]*/, '')}`)
        : q.chapter;
      const isStarred = Boolean(persisted.starred[q.id]);

      const metaEl = document.getElementById('q-meta');
      metaEl.innerHTML = `
        <span class="badge">${q.id}</span>
        <span class="badge ${levelBadgeClass(q.level)}">${translateLevel(q.level, lang)}</span>
        <span class="badge badge-mod">${q.chapter} · ${modTagText}</span>
        ${q.subtopic ? `<span class="badge badge-subtopic">${q.subtopic}</span>` : ''}
        <button type="button" class="star-btn ${isStarred ? 'starred' : ''}" id="btn-star-current">
          ${isStarred ? '★ ' + t.btnStarred : '☆ ' + t.btnStar}
        </button>
      `;
      document.getElementById('btn-star-current').onclick = () => {
        if (persisted.starred[q.id]) delete persisted.starred[q.id];
        else persisted.starred[q.id] = true;
        savePersisted();
        renderToolbar();
        renderQuestionAndGrid();
      };

      // Question Prompts by Language Mode
      const primaryEl = document.getElementById('q-primary');
      const secWrap = document.getElementById('q-secondary-wrap');
      secWrap.innerHTML = '';

      if (lang === 'en') {
        primaryEl.innerHTML = q.q;
        const btnToggle = document.createElement('button');
        btnToggle.type = 'button';
        btnToggle.className = 'alt-lang-toggle';
        btnToggle.textContent = view.peekOtherPrompt ? t.hideOtherPrompt : t.showOtherPrompt;
        btnToggle.onclick = () => {
          view.peekOtherPrompt = !view.peekOtherPrompt;
          renderQuestionAndGrid();
        };
        secWrap.appendChild(btnToggle);
        if (view.peekOtherPrompt) {
          const box = document.createElement('div');
          box.className = 'q-prompt-secondary';
          box.style.marginTop = '0.45rem';
          box.innerHTML = q.q_zh;
          secWrap.appendChild(box);
        }
      } else if (lang === 'zh') {
        primaryEl.innerHTML = q.q_zh;
        const btnToggle = document.createElement('button');
        btnToggle.type = 'button';
        btnToggle.className = 'alt-lang-toggle';
        btnToggle.textContent = view.peekOtherPrompt ? t.hideOtherPrompt : t.showOtherPrompt;
        btnToggle.onclick = () => {
          view.peekOtherPrompt = !view.peekOtherPrompt;
          renderQuestionAndGrid();
        };
        secWrap.appendChild(btnToggle);
        if (view.peekOtherPrompt) {
          const box = document.createElement('div');
          box.className = 'q-prompt-secondary';
          box.style.marginTop = '0.45rem';
          box.innerHTML = q.q;
          secWrap.appendChild(box);
        }
      } else {
        primaryEl.innerHTML = q.q;
        const box = document.createElement('div');
        box.className = 'q-prompt-secondary';
        box.innerHTML = q.q_zh;
        secWrap.appendChild(box);
      }

      // Rationale scratchpad
      const rInput = document.getElementById('user-rationale');
      rInput.value = persisted.rationales[q.id] || '';
      rInput.oninput = () => {
        persisted.rationales[q.id] = rInput.value;
        savePersisted();
      };

      // Choice buttons
      document.querySelectorAll('.choice-btn').forEach((btn) => {
        const val = btn.dataset.ans;
        btn.classList.remove('selected-pending', 'selected-correct', 'selected-wrong', 'reveal-correct');
        if (isDeferredExam) {
          if (ua === val) btn.classList.add('selected-pending');
        } else if (isRevealed) {
          if (ua && val === ua && ua === q.ans) btn.classList.add('selected-correct');
          else if (ua && val === ua && ua !== q.ans) btn.classList.add('selected-wrong');
          else if (val === q.ans) btn.classList.add('reveal-correct');
        }

        btn.onclick = () => {
          if (isDeferredExam) {
            persisted.mockChoices[q.id] = val;
            savePersisted();
            renderMockBanner();
            renderQuestionAndGrid();
            return;
          }
          const wasUnanswered = !persisted.answers[q.id];
          persisted.answers[q.id] = val;
          delete persisted.revealed[q.id];
          if (wasUnanswered) {
            persisted.streak = val === q.ans ? (persisted.streak || 0) + 1 : 0;
          }
          savePersisted();
          renderHeaderAndStats();
          renderToolbar();
          renderMockBanner();
          renderQuestionAndGrid();
        };
      });

      // Inline helper actions (Show Detailed Solution / Retry Item)
      const inlineRow = document.getElementById('inline-action-row');
      inlineRow.innerHTML = '';
      if (!isDeferredExam) {
        if (!isRevealed) {
          const btnShow = document.createElement('button');
          btnShow.type = 'button';
          btnShow.className = 'btn btn-sm';
          btnShow.textContent = t.btnShowAns;
          btnShow.onclick = () => {
            persisted.revealed[q.id] = true;
            savePersisted();
            renderQuestionAndGrid();
          };
          inlineRow.appendChild(btnShow);
        } else {
          const btnRetry = document.createElement('button');
          btnRetry.type = 'button';
          btnRetry.className = 'btn btn-sm';
          btnRetry.textContent = t.btnRetry;
          btnRetry.onclick = () => {
            delete persisted.answers[q.id];
            delete persisted.revealed[q.id];
            savePersisted();
            renderHeaderAndStats();
            renderToolbar();
            renderMockBanner();
            renderQuestionAndGrid();
          };
          inlineRow.appendChild(btnRetry);
        }
      }

      // Detailed Feedback Box
      const fb = document.getElementById('feedback-box');
      if (isRevealed) {
        const isOk = ua ? ua === q.ans : true;
        fb.className = 'feedback-box show ' + (ua ? (isOk ? 'correct' : 'wrong') : 'correct');

        const verdictTitle = ua
          ? (isOk ? t.fbCorrect : `${t.fbWrong} (${t.fbYouPicked} ${ua})`)
          : t.fbRevealed;

        const officialDesc = describeAnswerLabel(q.ans, lang);
        const enFormatted = formatDetailedExplanation(q.rationale);
        const zhFormatted = formatDetailedExplanation(q.rationale_zh);

        let bodySectionsHtml = '';
        if (lang === 'en') {
          bodySectionsHtml = `
            <div class="solution-section">
              <div class="solution-section-title"><span>${t.solEnHeader}</span></div>
              <div class="solution-body">${enFormatted}</div>
            </div>
            <div>
              <button type="button" class="alt-lang-toggle" id="btn-toggle-other-sol">
                ${view.peekOtherSol ? t.hideOtherSol : t.showOtherSol}
              </button>
              ${view.peekOtherSol ? `
                <div class="solution-section" style="margin-top:0.5rem;">
                  <div class="solution-section-title"><span>${t.solZhHeader}</span></div>
                  <div class="solution-body">${zhFormatted}</div>
                </div>
              ` : ''}
            </div>
          `;
        } else if (lang === 'zh') {
          bodySectionsHtml = `
            <div class="solution-section">
              <div class="solution-section-title"><span>${t.solZhHeader}</span></div>
              <div class="solution-body">${zhFormatted}</div>
            </div>
            <div>
              <button type="button" class="alt-lang-toggle" id="btn-toggle-other-sol">
                ${view.peekOtherSol ? t.hideOtherSol : t.showOtherSol}
              </button>
              ${view.peekOtherSol ? `
                <div class="solution-section" style="margin-top:0.5rem;">
                  <div class="solution-section-title"><span>${t.solEnHeader}</span></div>
                  <div class="solution-body">${enFormatted}</div>
                </div>
              ` : ''}
            </div>
          `;
        } else {
          bodySectionsHtml = `
            <div class="solution-section">
              <div class="solution-section-title"><span>${t.solZhHeader}</span></div>
              <div class="solution-body">${zhFormatted}</div>
            </div>
            <div class="solution-section">
              <div class="solution-section-title"><span>${t.solEnHeader}</span></div>
              <div class="solution-body">${enFormatted}</div>
            </div>
          `;
        }

        fb.innerHTML = `
          <div class="feedback-header">
            <span class="feedback-title ${ua && !isOk ? 'bad' : 'ok'}">${verdictTitle}</span>
            <span class="badge" style="font-size:0.83rem;padding:0.28rem 0.7rem;background:#fff;border:1px solid #cbd5e1;color:#0f172a;">
              ${t.fbOfficialAns} <strong>${officialDesc}</strong>
            </span>
          </div>
          ${bodySectionsHtml}
        `;

        const toggleSolBtn = document.getElementById('btn-toggle-other-sol');
        if (toggleSolBtn) {
          toggleSolBtn.onclick = () => {
            view.peekOtherSol = !view.peekOtherSol;
            renderQuestionAndGrid();
          };
        }
      } else {
        fb.className = 'feedback-box';
        fb.innerHTML = '';
      }

      document.getElementById('pos-indicator').textContent = `${view.currentIdx + 1} / ${list.length}`;
      renderMath(document.getElementById('question-card'));
    }

    function renderAll() {
      renderHeaderAndStats();
      renderToolbar();
      renderMockBanner();
      renderQuestionAndGrid();
    }

    buildShell();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initTrainer, 0));
  } else {
    setTimeout(initTrainer, 0);
  }
})();
