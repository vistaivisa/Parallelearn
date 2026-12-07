/* ============================================================================
 * CPSC 259 Final Exam Engine — Parallelearn
 * - Pre-exam "Exam Information" gate (identity, question count, 130m, honor code)
 * - No-pause server-synced countdown timer
 * - Single-attempt vs Unlimited practice enforcement via /api/exams/session
 * - Answer-release gating (explainEn/explainCn & correct answers hidden until released)
 * - C99-subset transpiler & sandbox (Arrays, 2D DMA, Strings, SLL, DLL, TreeNode, Queue, Heap)
 * ============================================================================ */
(function () {
  let cfg = null;
  let QUESTIONS = [];
  let DURATION_MIN = 130;
  let DURATION_MS = 130 * 60 * 1000;
  let TOTAL_MAX_PTS = 0;
  let STORAGE_KEY = 'pl_cpsc259_final_mock';

  // -------------------------------------------------------------------------
  // SVG Helpers (Trees & Graphs)
  // -------------------------------------------------------------------------
  function renderTreeSVG(nodes, highlights = []) {
    if (!nodes || !nodes.length) return '';
    const hiSet = new Set(highlights.map(String));
    const byId = new Map(nodes.map(n => [n.id, n]));
    const W = 540, H = Math.max(210, Math.max(...nodes.map(n => n.y)) + 42);
    let edges = '';
    for (const n of nodes) {
      if (n.left && byId.has(n.left)) {
        const c = byId.get(n.left);
        edges += `<line x1="${n.x}" y1="${n.y}" x2="${c.x}" y2="${c.y}" stroke="#64748b" stroke-width="2"/>`;
      }
      if (n.right && byId.has(n.right)) {
        const c = byId.get(n.right);
        edges += `<line x1="${n.x}" y1="${n.y}" x2="${c.x}" y2="${c.y}" stroke="#64748b" stroke-width="2"/>`;
      }
    }
    let circles = '';
    for (const n of nodes) {
      const isHi = hiSet.has(String(n.label ?? n.id));
      const fill = isHi ? '#fef08a' : '#ffffff';
      const stroke = isHi ? '#ca8a04' : '#0d6efd';
      circles += `
        <circle cx="${n.x}" cy="${n.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="13.5" font-weight="700" fill="#0f172a">${esc(String(n.label ?? n.id))}</text>
      `;
    }
    return `<div class="svg-wrap"><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;height:auto;display:block;margin:8px auto;">${edges}${circles}</svg></div>`;
  }

  function renderGraphSVG(vertices, edges, directed = false) {
    const byId = new Map(vertices.map(v => [v.id, v]));
    const W = 500, H = Math.max(210, Math.max(...vertices.map(v => v.y)) + 44);
    const defs = directed ? `<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="21" refY="3.5" orient="auto"><polygon points="0 0, 7 3.5, 0 7" fill="#475569"/></marker></defs>` : '';
    let edgeSvg = '';
    for (const e of edges) {
      const a = byId.get(e.from), b = byId.get(e.to);
      if (!a || !b) continue;
      edgeSvg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#64748b" stroke-width="2" ${directed ? 'marker-end="url(#arr)"' : ''}/>`;
      if (e.w !== undefined) {
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 6;
        edgeSvg += `<rect x="${mx - 10}" y="${my - 10}" width="20" height="15" rx="3" fill="#fff" opacity="0.9"/>
                    <text x="${mx}" y="${my + 2}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11.5" font-weight="700" fill="#b91c1c">${e.w}</text>`;
      }
    }
    let vSvg = '';
    for (const v of vertices) {
      vSvg += `<circle cx="${v.x}" cy="${v.y}" r="18" fill="#fff" stroke="#0d6efd" stroke-width="2.2"/>
               <text x="${v.x}" y="${v.y + 5}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13.5" font-weight="700" fill="#0f172a">${esc(v.id)}</text>`;
    }
    return `<div class="svg-wrap"><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;height:auto;display:block;margin:8px auto;">${defs}${edgeSvg}${vSvg}</svg></div>`;
  }

  window.CPSC259Helpers = { renderTreeSVG, renderGraphSVG };

  // -------------------------------------------------------------------------
  // Escaping & Highlighting
  // -------------------------------------------------------------------------
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function highlightC(code) {
    const kws = new Set(['void','int','long','short','char','float','double','size_t','bool','unsigned','signed','const','static','struct','typedef','return','if','else','while','for','break','continue','NULL','sizeof']);
    const lines = code.split('\n');
    return '<pre class="code-block"><code>' + lines.map(line => {
      return esc(line).replace(/\b([A-Za-z_]\w*)\b/g, (m) => kws.has(m) ? `<span class="kw">${m}</span>` : m);
    }).join('\n') + '</code></pre>';
  }
  window.CPSC259Helpers.highlightC = highlightC;

  // -------------------------------------------------------------------------
  // Answer Normalization
  // -------------------------------------------------------------------------
  function normVal(u, mode) {
    const s = String(u ?? '').trim();
    if (mode === 'number') return s.replace(/,/g, '');
    if (mode === 'seq') return s.replace(/[\[\],;]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (mode === 'text') return s.replace(/\s+/g, ' ').trim().toLowerCase();
    return s;
  }

  function evalAsymp(expr, n) {
    const clean = expr.replace(/\s+/g, '').replace(/θ|Θ|O|Ω|\(|\)/gi, m => (m === '(' || m === ')') ? m : '');
    let js = clean
      .replace(/log2\(n\)/gi, 'Math.log2(n)')
      .replace(/log\(n\)/gi, 'Math.log2(n)')
      .replace(/lg\(n\)/gi, 'Math.log2(n)')
      .replace(/n\^(\d+(?:\.\d+)?)/gi, 'Math.pow(n,$1)')
      .replace(/2\^n/gi, 'Math.pow(2,n)')
      .replace(/(\d)(n)/g, '$1*$2')
      .replace(/nMath/g, 'n*Math');
    try {
      return Function('n', 'return ' + js)(n);
    } catch { return NaN; }
  }

  function checkBlank(blank, userVal) {
    if (blank.options) {
      return String(userVal ?? '').trim() === String(blank.ans).trim();
    }
    if (blank.mode === 'asymp') {
      const u = String(userVal ?? '').trim(), e = String(blank.ans).trim();
      if (u.toLowerCase() === e.toLowerCase()) return true;
      const ratios = [];
      for (const n of [64, 256, 1024, 4096]) {
        const uv = evalAsymp(u, n), ev = evalAsymp(e, n);
        if (!isFinite(uv) || !isFinite(ev) || uv <= 0 || ev <= 0) return false;
        ratios.push(uv / ev);
      }
      return Math.abs(ratios[3] - ratios[2]) / ratios[3] < 0.05;
    }
    const nu = normVal(userVal, blank.mode || 'text');
    const alts = Array.isArray(blank.ans) ? blank.ans : [blank.ans];
    return alts.some(a => nu === normVal(a, blank.mode || 'text'));
  }

  // -------------------------------------------------------------------------
  // C99-Subset Transpiler & Sandbox
  // -------------------------------------------------------------------------
  const C_TYPES = new Set([
    'void','int','long','short','char','float','double','size_t','bool',
    'unsigned','signed','const','static',
    'Node','DLLNode','DoublyLinkedList','TreeNode','ArrayQueue','MaxHeap','Point','Student'
  ]);

  function tokenizeC(src) {
    const tokens = [];
    let i = 0, n = src.length;
    while (i < n) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '#') { while (i < n && src[i] !== '\n') i++; continue; }
      if (ch === '/' && src[i+1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (ch === '/' && src[i+1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i+1] === '/')) i++; i += 2; continue; }
      if (ch === '"' || ch === "'") {
        const q = ch; let s = ch; i++;
        while (i < n && src[i] !== q) {
          if (src[i] === '\\' && i + 1 < n) { s += src[i] + src[i+1]; i += 2; }
          else s += src[i++];
        }
        if (i < n) s += src[i++];
        if (q === "'") {
          let code = 0; const inner = s.slice(1, -1);
          if (inner === '\\0') code = 0;
          else if (inner === '\\n') code = 10;
          else if (inner === '\\t') code = 9;
          else if (inner === '\\\\') code = 92;
          else if (inner === "\\'") code = 39;
          else code = inner.charCodeAt(0) || 0;
          tokens.push({ t: 'num', v: String(code) }); continue;
        }
        tokens.push({ t: 'str', v: s }); continue;
      }
      if (/[0-9]/.test(ch)) { let s = ''; while (i < n && /[0-9a-zA-Z._]/.test(src[i])) s += src[i++]; tokens.push({ t: 'num', v: s }); continue; }
      if (/[a-zA-Z_]/.test(ch)) { let s = ''; while (i < n && /[a-zA-Z0-9_]/.test(src[i])) s += src[i++]; tokens.push({ t: 'id', v: s }); continue; }
      const two = src.slice(i, i + 2);
      if (['->','++','--','<=','>=','==','!=','&&','||','+=','-=','*=','/=','%='].includes(two)) { tokens.push({ t: 'op', v: two }); i += 2; continue; }
      tokens.push({ t: 'op', v: ch }); i++;
    }
    return tokens;
  }

  function isTypeTok(tok) { return tok && tok.t === 'id' && (C_TYPES.has(tok.v) || tok.v === 'struct'); }

  function transpileCtoJS(src) {
    const toks = tokenizeC(src);
    const out = [];
    let i = 0;
    function consumeType(idx) {
      let j = idx;
      while (j < toks.length && isTypeTok(toks[j])) {
        if (toks[j].v === 'struct') { j++; if (j < toks.length && toks[j].t === 'id') j++; }
        else j++;
      }
      while (j < toks.length && toks[j].v === '*') j++;
      return j;
    }
    while (i < toks.length) {
      if (toks[i].t === 'id' && (toks[i].v === 'typedef' || (toks[i].v === 'struct' && toks[i+1]?.t === 'id' && toks[i+2]?.v === '{'))) {
        let j = i;
        while (j < toks.length && toks[j].v !== '{' && toks[j].v !== ';') j++;
        if (toks[j]?.v === '{') {
          let d = 1; j++;
          while (j < toks.length && d > 0) { if (toks[j].v === '{') d++; else if (toks[j].v === '}') d--; j++; }
          while (j < toks.length && toks[j].v !== ';') j++;
          i = j + 1; continue;
        }
      }
      if (toks[i].v === '(' && i + 1 < toks.length && isTypeTok(toks[i+1])) {
        const endT = consumeType(i + 1);
        if (endT < toks.length && toks[endT].v === ')') { i = endT + 1; continue; }
      }
      if (toks[i].t === 'id' && toks[i].v === 'sizeof' && toks[i+1]?.v === '(') {
        let j = i + 2, inner = [];
        while (j < toks.length && toks[j].v !== ')') { inner.push(toks[j].v); j++; }
        const joined = inner.join(' ').replace(/\bstruct\s+/g, '').trim();
        if (joined === 'Node') out.push({ t: 'str', v: '"Node"' });
        else if (joined === 'DLLNode') out.push({ t: 'str', v: '"DLLNode"' });
        else if (joined === 'TreeNode') out.push({ t: 'str', v: '"TreeNode"' });
        else out.push({ t: 'num', v: '1' });
        i = j + 1; continue;
      }
      if (isTypeTok(toks[i])) {
        const afterT = consumeType(i);
        if (afterT < toks.length && toks[afterT].t === 'id') {
          const nameTok = toks[afterT];
          if (toks[afterT + 1]?.v === '(') {
            let p = afterT + 2, d = 1, params = [], cur = [];
            while (p < toks.length && d > 0) {
              if (toks[p].v === '(') d++;
              else if (toks[p].v === ')') { d--; if (d === 0) break; }
              if (toks[p].v === ',' && d === 1) { if (cur.length) params.push(cur[cur.length - 1].v); cur = []; }
              else if (toks[p].v !== '[' && toks[p].v !== ']') cur.push(toks[p]);
              p++;
            }
            if (cur.length && !(cur.length === 1 && cur[0].v === 'void')) params.push(cur[cur.length - 1].v);
            if (toks[p + 1]?.v === ';') { i = p + 2; continue; }
            if (toks[p + 1]?.v === '{') {
              out.push({ t: 'id', v: 'function' }, { t: 'id', v: nameTok.v }, { t: 'op', v: '(' });
              params.forEach((pm, idx) => { if (idx > 0) out.push({ t: 'op', v: ',' }); out.push({ t: 'id', v: pm }); });
              out.push({ t: 'op', v: ')' }, { t: 'op', v: '{' }, { t: 'id', v: '__tick();' });
              i = p + 2; continue;
            }
          }
          out.push({ t: 'id', v: 'let' });
          i = afterT; continue;
        }
      }
      if (toks[i].v === '->') { out.push({ t: 'op', v: '.' }); i++; continue; }
      if (toks[i].t === 'id' && toks[i].v === 'NULL') { out.push({ t: 'id', v: 'null' }); i++; continue; }
      if (toks[i].t === 'id' && toks[i].v === 'malloc') { out.push({ t: 'id', v: '__malloc' }); i++; continue; }
      if (toks[i].t === 'id' && toks[i].v === 'calloc') { out.push({ t: 'id', v: '__calloc' }); i++; continue; }
      if (toks[i].t === 'id' && toks[i].v === 'free') { out.push({ t: 'id', v: '__free' }); i++; continue; }
      if (toks[i].t === 'id' && toks[i].v === 'INT_MIN') { out.push({ t: 'num', v: '-2147483648' }); i++; continue; }
      if (toks[i].t === 'id' && toks[i].v === 'INT_MAX') { out.push({ t: 'num', v: '2147483647' }); i++; continue; }
      if ((toks[i].v === 'while' || toks[i].v === 'for') && toks[i+1]?.v === '(') {
        out.push(toks[i]); i++;
        let d = 0;
        while (i < toks.length) {
          if (toks[i].v === '(') d++;
          else if (toks[i].v === ')') d--;
          if (d === 1 && isTypeTok(toks[i]) && toks[i+1]?.t === 'id') { out.push({ t: 'id', v: 'let' }); i = consumeType(i); continue; }
          if (toks[i].v === '->') out.push({ t: 'op', v: '.' });
          else if (toks[i].t === 'id' && toks[i].v === 'NULL') out.push({ t: 'id', v: 'null' });
          else out.push(toks[i]);
          i++; if (d === 0) break;
        }
        if (toks[i]?.v === '{') { out.push(toks[i], { t: 'id', v: '__tick();' }); i++; }
        continue;
      }
      if (toks[i].v === ',' && toks[i+1]?.v === '*' && toks[i+2]?.t === 'id') { out.push(toks[i]); i += 2; continue; }
      out.push(toks[i]); i++;
    }

    function findL(arr, endIdx) {
      let j = endIdx; if (j < 0) return 0;
      if (arr[j].v === ')' || arr[j].v === ']') {
        const c = arr[j].v, o = c === ')' ? '(' : '['; let d = 1; j--;
        while (j >= 0 && d > 0) { if (arr[j].v === c) d++; else if (arr[j].v === o) d--; j--; }
        while (j >= 0 && (arr[j].t === 'id' || arr[j].v === '.')) j--;
        return j + 1;
      }
      while (j >= 0 && (arr[j].t === 'id' || arr[j].t === 'num' || arr[j].v === '.')) j--;
      return j + 1;
    }
    function findR(arr, startIdx) {
      let j = startIdx; if (j >= arr.length) return arr.length - 1;
      if (arr[j].v === '-' || arr[j].v === '+') j++;
      if (arr[j]?.v === '(') { let d = 1; j++; while (j < arr.length && d > 0) { if (arr[j].v === '(') d++; else if (arr[j].v === ')') d--; j++; } return j - 1; }
      if (arr[j]?.t === 'id' || arr[j]?.t === 'num') {
        j++;
        while (j < arr.length && (arr[j].v === '.' || arr[j].v === '[' || arr[j].v === '(')) {
          if (arr[j].v === '.') j += 2;
          else { const o = arr[j].v, c = o === '[' ? ']' : ')'; let d = 1; j++; while (j < arr.length && d > 0) { if (arr[j].v === o) d++; else if (arr[j].v === c) d--; j++; } }
        }
        return j - 1;
      }
      return j;
    }
    let cur = out;
    for (let g = 0; g < 200; g++) {
      const idx = cur.findIndex(t => t.t === 'op' && t.v === '/');
      if (idx === -1) break;
      const ls = findL(cur, idx - 1), re = findR(cur, idx + 1);
      cur = [...cur.slice(0, ls), { t: 'id', v: '__idiv' }, { t: 'op', v: '(' }, ...cur.slice(ls, idx), { t: 'op', v: ',' }, ...cur.slice(idx + 1, re + 1), { t: 'op', v: ')' }, ...cur.slice(re + 1)];
    }
    let js = '';
    for (let k = 0; k < cur.length; k++) {
      const prev = cur[k - 1], tk = cur[k];
      if (prev && ((prev.t === 'id' && (tk.t === 'id' || tk.t === 'num')) || (prev.t === 'num' && tk.t === 'id') || (prev.v === 'return' && tk.v !== ';'))) js += ' ';
      js += tk.v;
      if (tk.v === ';' || tk.v === '{' || tk.v === '}') js += '\n';
    }
    return js;
  }

  function createSandbox(opts = {}) {
    const allowMalloc = opts.allowMalloc !== false;
    const allowFree = opts.allowFree !== false;
    let nextId = 1, mallocCount = 0, freeCount = 0, ticks = 0;
    const live = new Map(), freed = new Set();
    function __tick() { if (++ticks > 80000) throw new Error('Infinite loop or recursion detected.'); }
    function __idiv(a, b) { if (b === 0) throw new Error('Division by zero.'); return Math.trunc(a / b); }
    function wrapArr(len, id, initVal = 0) {
      const arr = new Array(len).fill(initVal);
      return new Proxy(arr, {
        get(t, p) {
          if (p === '__id') return id;
          if (p === '__raw') return t;
          if (p === 'length') return t.length;
          if (freed.has(id)) throw new Error('Use-after-free detected!');
          if (typeof p === 'string' && /^-?\d+$/.test(p)) {
            const i = Number(p);
            if (i < 0 || i >= t.length) throw new Error(`Array index out of bounds: [${i}] (len ${t.length})`);
            return t[i];
          }
          return t[p];
        },
        set(t, p, v) {
          if (freed.has(id)) throw new Error('Use-after-free detected!');
          if (typeof p === 'string' && /^-?\d+$/.test(p)) {
            const i = Number(p);
            if (i < 0 || i >= t.length) throw new Error(`Array write out of bounds: [${i}] (len ${t.length})`);
            t[i] = v; return true;
          }
          t[p] = v; return true;
        }
      });
    }
    function wrapNode(raw, id) {
      return new Proxy(raw, {
        get(t, p) { if (p === '__id') return id; if (freed.has(id)) throw new Error('Use-after-free on node!'); return t[p]; },
        set(t, p, v) { if (freed.has(id)) throw new Error('Use-after-free on node!'); t[p] = v; return true; }
      });
    }
    function makeIntArray(vals, cap) {
      const id = nextId++, p = wrapArr(Math.max(cap || vals.length, vals.length), id, 0);
      for (let i = 0; i < vals.length; i++) p[i] = vals[i];
      live.set(id, p); return p;
    }
    function makeCStr(str, cap) {
      const id = nextId++, buf = wrapArr(Math.max(cap || (str.length + 1), str.length + 1), id, 0);
      for (let i = 0; i < str.length; i++) buf[i] = str.charCodeAt(i);
      buf[str.length] = 0; live.set(id, buf); return buf;
    }
    function readCStr(buf) {
      if (!buf) return null;
      let s = '';
      for (let i = 0; i < buf.length; i++) { if (buf[i] === 0) return s; s += String.fromCharCode(buf[i]); }
      throw new Error('Missing null terminator (\\0)!');
    }
    function makeSLL(vals) {
      let head = null, prev = null, ids = [];
      for (const v of vals) {
        const id = nextId++, nd = wrapNode({ data: v, next: null }, id);
        live.set(id, nd); ids.push(id);
        if (!head) head = nd; else prev.next = nd;
        prev = nd;
      }
      return { head, ids };
    }
    function readSLL(head) {
      const vals = [], ids = [], seen = new Set(); let c = head;
      while (c) {
        if (seen.has(c.__id)) throw new Error('Cycle detected in SLL!');
        seen.add(c.__id); vals.push(c.data); ids.push(c.__id); c = c.next;
      }
      return { vals, ids };
    }
    function makeDLL(vals) {
      let front = null, back = null, ids = [];
      for (const v of vals) {
        const id = nextId++, nd = wrapNode({ data: v, prev: back, next: null }, id);
        live.set(id, nd); ids.push(id);
        if (!front) front = nd; else back.next = nd;
        back = nd;
      }
      return { dll: { front, back, length: vals.length }, ids };
    }
    function readDLL(dll) {
      const vals = [], ids = [], seen = new Set(); let c = dll.front, prev = null;
      if ((c === null) !== (dll.back === null)) throw new Error('Inconsistent DLL front/back!');
      while (c) {
        if (seen.has(c.__id)) throw new Error('Cycle detected in DLL!');
        if (c.prev !== prev) throw new Error(`Broken DLL prev pointer at ${c.data}!`);
        seen.add(c.__id); vals.push(c.data); ids.push(c.__id); prev = c; c = c.next;
      }
      if (prev !== dll.back) throw new Error('dll->back does not match last node!');
      return { vals, ids };
    }
    function makeTree(spec) {
      if (!spec) return null;
      const id = nextId++;
      const nd = wrapNode({ data: spec.v, left: makeTree(spec.l), right: makeTree(spec.r) }, id);
      live.set(id, nd);
      return nd;
    }
    function readTreeInorder(root) {
      const res = [], seen = new Set();
      function dfs(n) {
        if (!n) return;
        if (seen.has(n.__id)) throw new Error('Cycle detected in tree!');
        seen.add(n.__id);
        dfs(n.left); res.push(n.data); dfs(n.right);
      }
      dfs(root);
      return res;
    }
    function makeQueue(vals, cap, front) {
      const buf = makeIntArray(new Array(cap).fill(0), cap);
      for (let i = 0; i < vals.length; i++) buf[(front + i) % cap] = vals[i];
      return { q: { data: buf, front, size: vals.length, capacity: cap } };
    }
    function makeHeap(vals, cap) {
      const buf = makeIntArray(vals, Math.max(cap || vals.length, vals.length));
      return { h: { arr: buf, size: vals.length, capacity: Math.max(cap || vals.length, vals.length) }, raw: buf.__raw };
    }
    function __malloc(arg) {
      if (!allowMalloc) throw new Error('Illegal malloc() call.');
      mallocCount++; const id = nextId++;
      if (arg === 'Node') { const n = wrapNode({ data: 0, next: null }, id); live.set(id, n); return n; }
      if (arg === 'DLLNode') { const n = wrapNode({ data: 0, prev: null, next: null }, id); live.set(id, n); return n; }
      if (arg === 'TreeNode') { const n = wrapNode({ data: 0, left: null, right: null }, id); live.set(id, n); return n; }
      const len = Math.max(1, Number(arg) || 1);
      const b = wrapArr(len, id, 0); live.set(id, b); return b;
    }
    function __calloc(c, s) { return __malloc(Number(c) * Number(s)); }
    function __free(ptr) {
      if (!ptr) return;
      if (!allowFree) throw new Error('Illegal free() call.');
      const id = ptr.__id;
      if (!id || freed.has(id)) throw new Error('Invalid or double free()!');
      freed.add(id); live.delete(id); freeCount++;
    }
    function __strlen(s) { if (!s) throw new Error('NULL in strlen'); let i = 0; while (i < s.length && s[i] !== 0) { __tick(); i++; } return i; }
    function __strcpy(d, s) { let i = 0; while (s[i] !== 0) { __tick(); d[i] = s[i]; i++; } d[i] = 0; return d; }
    function __strcmp(a, b) { let i = 0; while (a[i] !== 0 && a[i] === b[i]) { __tick(); i++; } return a[i] - b[i]; }
    function compileFn(src, fnName) {
      const js = transpileCtoJS(src);
      const f = new Function('__malloc','__calloc','__free','__tick','__idiv','strlen','strcpy','strcmp',
        js + `\nif (typeof ${fnName} !== 'function') throw new Error('Function "${fnName}" not found.');\nreturn ${fnName};`);
      return f(__malloc, __calloc, __free, __tick, __idiv, __strlen, __strcpy, __strcmp);
    }
    return { compileFn, makeIntArray, makeCStr, readCStr, makeSLL, readSLL, makeDLL, readDLL, makeTree, readTreeInorder, makeQueue, makeHeap, getStats: () => ({ liveCount: live.size, mallocCount, freeCount }) };
  }

  function runCodeTests(src, fnName, opts, tests) {
    try { createSandbox(opts).compileFn(src, fnName); }
    catch (e) { return { compileError: e.message, score: 0, results: [] }; }
    let score = 0; const results = [];
    for (const t of tests) {
      try {
        const sb = createSandbox(opts);
        const fn = sb.compileFn(src, fnName);
        t.run(fn, sb);
        score += t.pts;
        results.push({ name: t.name, pts: t.pts, earned: t.pts, pass: true, detail: '' });
      } catch (e) {
        results.push({ name: t.name, pts: t.pts, earned: 0, pass: false, detail: e.message });
      }
    }
    return { compileError: null, score, results };
  }
  window.CPSC259Helpers.runCodeTests = runCodeTests;

  // -------------------------------------------------------------------------
  // Exam State & Server Session Sync
  // -------------------------------------------------------------------------
  let sessionInfo = {
    online: false,
    user: { id: 0, username: 'Student', full_name: '', email: '', role: 'user' },
    policy: { examMode: 'practice', answersReleased: true, allowPause: false },
    retractAt: null,
    attempt: null,
    serverOffsetMs: 0,
  };

  function defaultState() {
    const qs = {};
    for (const q of QUESTIONS) {
      qs[q.id] = q.kind === 'code'
        ? { code: q.starterCode || '', attempts: 0, score: 0, lastReport: null }
        : { inputs: {}, attempts: 0, score: 0, results: null };
    }
    return {
      started: false,
      startedAtMs: null,
      finished: false,
      submittedAtMs: null,
      view: 'overview',
      focusIdx: 0,
      qs,
    };
  }

  let state = null;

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
    if (sessionInfo.reviewMode) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  async function initSession() {
    try {
      const sp = new URLSearchParams(location.search);
      const revAtt = sp.get('reviewAttemptId');
      const revSub = sp.get('reviewSubmissionId');
      let apiUrl = '/api/exams/session?path=' + encodeURIComponent(location.pathname);
      if (revAtt) apiUrl += '&reviewAttemptId=' + encodeURIComponent(revAtt);
      if (revSub) apiUrl += '&reviewSubmissionId=' + encodeURIComponent(revSub);

      const res = await fetch(apiUrl, {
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

        if (data.policy?.reviewMode && data.reviewAttempt) {
          sessionInfo.reviewMode = true;
          sessionInfo.reviewStudentName = data.reviewAttempt.studentName || 'Student';
          let parsedQs = {};
          try { parsedQs = JSON.parse(data.reviewAttempt.answerJson || '{}'); } catch {}
          const base = defaultState();
          state = {
            ...base,
            started: true,
            finished: true,
            startedAtMs: data.reviewAttempt.startedAtMs || null,
            submittedAtMs: data.reviewAttempt.submittedAtMs || null,
            view: 'overview',
            qs: { ...base.qs, ...parsedQs },
          };
        } else if (sessionInfo.attempt) {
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
        } else if (sessionInfo.policy.examMode === 'single_attempt' && state.finished) {
          // Admin reset this student's attempt on the server: reset local state cleanly
          state = defaultState();
          saveLocalState();
        }
      }
    } catch {}
    render();
    startTicker();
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

  let tickerId = null;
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
      if (rem <= 0) {
        finishExam(true);
      }
    }, 500);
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
    state.view = 'overview';
    saveLocalState();
    render();
  }

  function totalScore() {
    return QUESTIONS.reduce((s, q) => s + (state.qs[q.id]?.score || 0), 0);
  }

  async function finishExam(autoTimeout = false) {
    if (state.finished) return;
    if (!autoTimeout && !confirm('Submit and finish the exam? Once submitted, you cannot edit answers.')) return;

    // Auto-grade any unsaved blanks
    for (const q of QUESTIONS) {
      if (q.kind === 'blanks') {
        const st = state.qs[q.id];
        if (st.attempts === 0 && Object.values(st.inputs || {}).some(v => String(v || '').trim() !== '')) {
          gradeBlanksInternal(q);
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
    if (!confirm('Start a fresh timed attempt? Your current answers will be cleared.')) return;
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

  function gradeBlanksInternal(q) {
    const st = state.qs[q.id];
    const maxAtt = q.maxAttempts || 2;
    if (st.attempts >= maxAtt) return;
    st.attempts++;
    const results = {};
    let correct = 0;
    for (const b of q.blanks) {
      const ok = checkBlank(b, st.inputs[b.key]);
      results[b.key] = ok;
      if (ok) correct++;
    }
    st.results = results;
    const maxForAttempt = st.attempts === 1 ? q.points : q.points * 0.5;
    const attemptScore = Math.round((correct / q.blanks.length) * maxForAttempt * 100) / 100;
    st.score = Math.max(st.score || 0, attemptScore);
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

  window.CPSC259Exam = {
    goOverview() { state.view = 'overview'; saveLocalState(); render(); },
    goQuestion(idx) { state.view = 'question'; state.focusIdx = idx; saveLocalState(); render(); },
    finishExam() { finishExam(false); },
    resetPractice,
    gradeBlanks(qId) {
      if (state.finished) return;
      const q = QUESTIONS.find(x => x.id === qId);
      const st = state.qs[qId];
      if (!q || st.attempts >= (q.maxAttempts || 2)) return;
      document.querySelectorAll('[data-bkey]').forEach(el => { st.inputs[el.dataset.bkey] = el.value; });
      gradeBlanksInternal(q);
      saveLocalState();
      autosaveToServer();
      render();
    },
    saveBlanks(qId) {
      if (state.finished) return;
      const st = state.qs[qId];
      document.querySelectorAll('[data-bkey]').forEach(el => { st.inputs[el.dataset.bkey] = el.value; });
      saveLocalState();
      autosaveToServer();
    },
    gradeCode(qId) {
      if (state.finished) return;
      const q = QUESTIONS.find(x => x.id === qId);
      const st = state.qs[qId];
      const maxAtt = q.maxAttempts || 40;
      if (!q || st.attempts >= maxAtt) return;
      const ta = document.getElementById('code-editor');
      if (ta) st.code = ta.value;
      st.attempts++;
      const rep = q.grade(st.code);
      st.lastReport = rep;
      st.score = rep.score || 0;
      saveLocalState();
      autosaveToServer();
      render();
    },
    saveCode(qId) {
      if (state.finished) return;
      const st = state.qs[qId];
      const ta = document.getElementById('code-editor');
      if (ta) st.code = ta.value;
      saveLocalState();
      autosaveToServer();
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
    },
  };

  // -------------------------------------------------------------------------
  // Renderers
  // -------------------------------------------------------------------------
  function canShowAnswers() {
    if (!state.finished) return false;
    return sessionInfo.policy.answersReleased !== false;
  }

  function getQuestionMeta(q) {
    const st = state.qs[q.id];
    const maxAtt = q.kind === 'code' ? (q.maxAttempts || 40) : (q.maxAttempts || 2);
    const attemptsLeft = Math.max(0, maxAtt - st.attempts);
    const nextAvail = (state.finished || attemptsLeft === 0 || (q.kind !== 'code' && st.score >= q.points))
      ? 0
      : (q.kind !== 'code' && st.attempts === 1 ? Math.round(q.points * 0.5 * 100) / 100 : q.points);
    return { st, maxAtt, attemptsLeft, nextAvail };
  }

  function getDisplayName() {
    if (sessionInfo.reviewMode && sessionInfo.reviewStudentName) {
      return sessionInfo.reviewStudentName;
    }
    const fn = (sessionInfo.user.full_name || '').trim();
    return fn || sessionInfo.user.username || 'Student';
  }

  function renderNavbar() {
    const rem = getRemainingMs();
    const timerCls = state.finished ? 'timer-pill done' : (state.started && rem < 600000 ? 'timer-pill low' : 'timer-pill');
    const timerTxt = !state.started ? fmtClock(DURATION_MS) : (state.finished ? 'Submitted' : fmtClock(rem));
    const isAdmin = sessionInfo.user.role === 'admin';
    return `
      <nav class="pl-navbar">
        <div class="pl-nav-left">
          <a class="pl-brand" href="/courses/CPSC259/Mock%20Final.html">ParallelTest</a>
          <span class="pl-course">CPSC 259</span>
          ${state.started ? `<span class="pl-nav-link" onclick="CPSC259Exam.goOverview()">Overview</span>` : ''}
          ${state.started && state.view === 'question' ? `<span class="pl-nav-link">Question ${state.focusIdx + 1}</span>` : ''}
        </div>
        <div class="pl-nav-right">
          <span id="nav-timer" class="${timerCls}" title="Timed assessment cannot be paused">${timerTxt}</span>
          <div class="nav-user-wrap">
            <button type="button" class="nav-user-btn" onclick="CPSC259Exam.toggleUserMenu(event)">
              <span>${esc(getDisplayName())}</span>
              <span class="nav-user-caret"></span>
            </button>
            <div id="nav-user-menu" class="nav-user-menu">
              ${isAdmin ? `<a href="/admin.html" class="nav-user-item">Admin Console</a>` : ''}
              <a href="/settings.html" class="nav-user-item">Settings</a>
              <div class="nav-user-divider"></div>
              <button type="button" class="nav-user-item" onclick="CPSC259Exam.logout()">Log out</button>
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
      <div class="overview-wrap">
        <div class="pl-card">
          <div class="pl-card-header dark">
            <span>Exam Information — ${esc(cfg.title)}</span>
          </div>
          <div class="pl-card-body">
            <div class="info-grid">
              <div class="info-box"><div class="info-lbl">Time Limit</div><div class="info-val">${DURATION_MIN} minutes</div></div>
              <div class="info-box"><div class="info-lbl">Questions</div><div class="info-val">${QUESTIONS.length}</div></div>
              <div class="info-box"><div class="info-lbl">Total Points</div><div class="info-val">${TOTAL_MAX_PTS} pts</div></div>
            </div>

            <div class="alert-box warn">
              ${isSingle
                ? '<strong>Notice:</strong> You have 1 attempt for this assessment.'
                : '<strong>Notice:</strong> Unlimited practice attempts.'}
            </div>

            <label class="honor-row">
              <input type="checkbox" id="honor-check" onchange="document.getElementById('btn-start-exam').disabled = !this.checked;" />
              <span>I confirm that I am <strong>${esc(uname)}</strong>, I will abide by Academic Integrity rules, and I understand the timer cannot be paused once started.</span>
            </label>
            ${sessionInfo.retractAt ? `<div style="margin-top:10px;font-size:12.5px;color:var(--pl-muted);text-align:right;">Closes at ${esc(new Date(sessionInfo.retractAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }))}</div>` : ''}
          </div>
          <div class="pl-card-footer" style="justify-content:center;">
            <button id="btn-start-exam" class="btn btn-primary" disabled onclick="CPSC259Exam.startExam()">Start Exam</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderOverview() {
    const earned = totalScore();
    const pct = TOTAL_MAX_PTS ? Math.round((earned / TOTAL_MAX_PTS) * 100) : 0;
    const isSingle = sessionInfo.policy.examMode === 'single_attempt';
    const ansReady = canShowAnswers();

    const rows = QUESTIONS.map((q, idx) => {
      const { st, maxAtt, attemptsLeft, nextAvail } = getQuestionMeta(q);
      const statusBadge = st.attempts === 0
        ? '<span class="badge badge-secondary">Not attempted</span>'
        : (st.score >= q.points
            ? '<span class="badge badge-success">Full credit</span>'
            : (st.score > 0 ? '<span class="badge badge-warning">Partial</span>' : '<span class="badge badge-danger">0 pts</span>'));
      return `
        <tr>
          <td><button class="q-link" onclick="CPSC259Exam.goQuestion(${idx})">Q${idx + 1}: ${esc(q.title)}</button></td>
          <td>${attemptsLeft} left (${st.attempts}/${maxAtt})</td>
          <td>${nextAvail} pts</td>
          <td><strong>${st.score.toFixed(1).replace(/\.0$/, '')}</strong> / ${q.points}</td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="overview-wrap">
        ${state.finished ? `
          <div class="alert-box ${ansReady ? 'success' : 'info'}">
            <strong>${sessionInfo.reviewMode ? `Instructor Review Mode — ${esc(getDisplayName())}` : 'Exam Submitted'}</strong> — Score: <strong>${earned.toFixed(1).replace(/\.0$/, '')} / ${TOTAL_MAX_PTS} (${pct}%)</strong>.
            ${sessionInfo.reviewMode
              ? 'Click any question below to inspect the student\'s full rendered exam responses and grading.'
              : (ansReady
                  ? 'Answers and explanations are now available below.'
                  : 'Answers and explanations are currently withheld until released by your instructor.')}
          </div>
        ` : ''}
        <div class="pl-card">
          <div class="pl-card-header primary">
            <span>${esc(cfg.title)} — Assessment Overview</span>
            <span class="badge badge-info">${DURATION_MIN} min · No Pause</span>
          </div>
          <div class="pl-card-body" style="padding:0;">
            <div style="padding:14px 18px;border-bottom:1px solid var(--pl-border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div><strong>Student:</strong> ${esc(getDisplayName())} &nbsp;|&nbsp; <strong>Score:</strong> ${earned.toFixed(1).replace(/\.0$/, '')} / ${TOTAL_MAX_PTS}</div>
              <div style="min-width:220px;flex:0 1 260px;">
                <div class="pl-progress">
                  <div class="pl-progress-fill" style="width:${pct}%"></div>
                  <div class="pl-progress-label ${pct >= 50 ? 'on-green' : ''}">${pct}%</div>
                </div>
              </div>
            </div>
            <table class="pl-table">
              <thead><tr><th>Question</th><th>Attempts Left</th><th>Next Available</th><th>Score</th><th>Status</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <div class="pl-card-footer">
            <span style="color:var(--pl-muted);font-size:13px;">${isSingle ? 'Single Attempt' : 'Unlimited Practice'}</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${!state.finished ? `<button class="btn btn-danger" onclick="CPSC259Exam.finishExam()">Submit Exam</button>` : ''}
              ${state.finished && !isSingle ? `<button class="btn btn-outline" onclick="CPSC259Exam.resetPractice()">Practice Again</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderQuestion() {
    const idx = state.focusIdx;
    const q = QUESTIONS[idx];
    const { st, maxAtt, attemptsLeft, nextAvail } = getQuestionMeta(q);
    const done = state.finished || st.attempts >= maxAtt || st.score >= q.points;
    const ansReady = canShowAnswers();

    let bodyHtml = `<div class="spec-block">${q.prompt}</div>`;
    if (q.kind === 'blanks') {
      bodyHtml += `<div class="blanks-list">` + q.blanks.map(b => {
        const val = st.inputs[b.key] ?? '';
        const resCls = st.results ? (st.results[b.key] ? 'ok' : 'bad') : '';
        const inputHtml = b.options
          ? `<select class="blank-input ${resCls}" data-bkey="${b.key}" ${done ? 'disabled' : ''}>
               <option value="">-- Select --</option>
               ${b.options.map(op => `<option value="${esc(op)}" ${val === op ? 'selected' : ''}>${esc(op)}</option>`).join('')}
             </select>`
          : `<input type="text" class="blank-input ${resCls}" data-bkey="${b.key}" value="${esc(val)}" placeholder="${esc(b.ph || '')}" ${done ? 'disabled' : ''} />`;
        return `
          <div class="blank-row">
            <label>${b.label}</label>
            ${inputHtml}
            ${st.results ? `<span class="res-tag ${st.results[b.key] ? 'ok' : 'bad'}">${st.results[b.key] ? '✓ Correct' : '✗ Incorrect'}</span>` : ''}
            ${ansReady && (!st.results || !st.results[b.key]) ? `<div class="ans-reveal">Answer: <code class="inline">${esc(Array.isArray(b.ans) ? b.ans[0] : b.ans)}</code></div>` : ''}
          </div>
        `;
      }).join('') + `</div>`;
    } else if (q.kind === 'code') {
      bodyHtml += `
        <div class="ide-wrap">
          <div class="ide-head"><span>C99 Editor — ${esc(q.fnName || 'solution.c')}</span><span>${q.points} pts</span></div>
          <textarea id="code-editor" class="ide-editor" spellcheck="false" ${state.finished ? 'disabled' : ''}>${esc(st.code)}</textarea>
        </div>
      `;
      if (st.lastReport) {
        const rep = st.lastReport;
        if (rep.compileError) {
          bodyHtml += `<div class="alert-box danger"><strong>Compile / Syntax Error:</strong> ${esc(rep.compileError)}</div>`;
        } else {
          bodyHtml += `<div class="test-results">` + rep.results.map(r => `
            <div class="test-row ${r.pass ? 'pass' : 'fail'}">
              <span>${r.pass ? '✓' : '✗'} ${esc(r.name)} (${r.earned}/${r.pts} pts)</span>
              ${r.detail ? `<span class="test-err">${esc(r.detail)}</span>` : ''}
            </div>
          `).join('') + `</div>`;
        }
      }
      if (ansReady && q.refSolution) {
        bodyHtml += `<div class="sol-box"><strong>Reference Solution:</strong>${highlightC(q.refSolution)}</div>`;
      }
    }

    if (ansReady && q.explainEn) {
      bodyHtml += `
        <div class="explain-box">
          <div><strong>Explanation:</strong> ${q.explainEn}</div>
        </div>
      `;
    } else if (state.finished && !ansReady) {
      bodyHtml += `<div class="alert-box info" style="margin-top:12px;">Answers and explanations are currently withheld until released by your instructor.</div>`;
    }

    const actionsHtml = q.kind === 'code'
      ? `<button class="btn btn-primary" onclick="CPSC259Exam.gradeCode('${q.id}')" ${state.finished || st.attempts >= maxAtt ? 'disabled' : ''}>Save &amp; Grade</button>
         <button class="btn btn-info" onclick="CPSC259Exam.saveCode('${q.id}')" ${state.finished ? 'disabled' : ''}>Save Only</button>`
      : `<button class="btn btn-primary" onclick="CPSC259Exam.gradeBlanks('${q.id}')" ${done ? 'disabled' : ''}>Save &amp; Grade</button>
         <button class="btn btn-info" onclick="CPSC259Exam.saveBlanks('${q.id}')" ${done ? 'disabled' : ''}>Save Only</button>`;

    return `
      <div class="focus-grid">
        <div class="pl-card">
          <div class="pl-card-header primary">
            <span>Question ${idx + 1} of ${QUESTIONS.length} — ${esc(q.title)}</span>
          </div>
          <div class="pl-card-body">${bodyHtml}</div>
          <div class="pl-card-footer">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
              ${actionsHtml}
              <span style="font-size:13px;color:var(--pl-muted);">Attempts left: <strong>${attemptsLeft}</strong> &nbsp;|&nbsp; Next available: <strong>${nextAvail} pts</strong></span>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-outline" onclick="CPSC259Exam.goQuestion(${idx - 1})" ${idx === 0 ? 'disabled' : ''}>&larr; Prev</button>
              <button class="btn btn-outline" onclick="CPSC259Exam.goQuestion(${idx + 1})" ${idx === QUESTIONS.length - 1 ? 'disabled' : ''}>Next &rarr;</button>
            </div>
          </div>
        </div>
        <div>
          <div class="pl-card">
            <div class="pl-card-header secondary">Question Status</div>
            <div class="pl-card-body">
              <p style="margin-top:0;"><strong>Score:</strong> ${st.score.toFixed(1).replace(/\.0$/, '')} / ${q.points} pts</p>
              <p><strong>Attempts Left:</strong> ${attemptsLeft} / ${maxAtt}</p>
              <p><strong>Next Available:</strong> ${nextAvail} pts</p>
              <button class="btn btn-outline btn-block" onclick="CPSC259Exam.goOverview()">Back to Overview</button>
              ${!state.finished ? `<button class="btn btn-danger btn-block" style="margin-top:8px;" onclick="CPSC259Exam.finishExam()">Submit Exam</button>` : ''}
            </div>
          </div>
          <div class="pl-card">
            <div class="pl-card-header secondary">Navigator</div>
            <div class="pl-card-body q-nav-grid">
              ${QUESTIONS.map((item, i) => {
                const s = state.qs[item.id];
                const cls = i === idx ? 'btn-primary' : (s.score >= item.points ? 'btn-success-soft' : (s.attempts > 0 ? 'btn-warn-soft' : 'btn-outline'));
                return `<button class="btn btn-sm ${cls}" onclick="CPSC259Exam.goQuestion(${i})">Q${i + 1}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('app-root');
    if (!root) return;
    let mainHtml = '';
    if (!state.started) mainHtml = renderPreExamGate();
    else if (state.view === 'overview') mainHtml = renderOverview();
    else mainHtml = renderQuestion();

    root.innerHTML = renderNavbar() + `<main class="pl-container">${mainHtml}</main>`;

    const ed = document.getElementById('code-editor');
    if (ed) {
      ed.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = ed.selectionStart, end = ed.selectionEnd;
          ed.value = ed.value.substring(0, start) + '    ' + ed.value.substring(end);
          ed.selectionStart = ed.selectionEnd = start + 4;
        }
      });
    }
  }

  window.CPSC259Exam.startExam = startExam;

  function bootExam() {
    cfg = window.EXAM_CONFIG;
    if (!cfg) {
      document.body.innerHTML = '<div style="padding:2rem;font-family:sans-serif;color:#dc3545;">Missing EXAM_CONFIG.</div>';
      return;
    }
    QUESTIONS = cfg.questions || [];
    DURATION_MIN = cfg.durationMinutes || 130;
    DURATION_MS = DURATION_MIN * 60 * 1000;
    TOTAL_MAX_PTS = QUESTIONS.reduce((s, q) => s + (q.points || 0), 0);
    STORAGE_KEY = cfg.storageKey || ('pl_cpsc259_final_' + (cfg.id || 'mock'));
    state = loadLocalState();
    initSession();
  }

  document.addEventListener('click', () => {
    const m = document.getElementById('nav-user-menu');
    if (m) m.classList.remove('open');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootExam);
  } else {
    bootExam();
  }
})();
