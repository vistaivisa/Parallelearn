import { apiFetch, renderRoleBadge, escapeHtml } from './api.js';

const ALLOWED_KEY_RE = /^(parallelLearn:|pl:|pl_|elec201_)/i;
const UNDO_SESSION_KEY = 'pl_settings_undo_snapshot_v1';

const bannerEl = document.getElementById('status-banner');
const localSummaryEl = document.getElementById('local-summary');
const cloudSummaryEl = document.getElementById('cloud-summary');
const cloudUpdatedEl = document.getElementById('cloud-updated');
const cloudHeaderMetaEl = document.getElementById('cloud-header-meta');
const cloudDetailsSummaryEl = document.getElementById('cloud-details-summary');
const cloudTableBodyEl = document.getElementById('cloud-table-body');
const localCourseTbodyEl = document.getElementById('local-course-tbody');
const btnUndoRestore = document.getElementById('btn-undo-restore');

function showBanner(msg, kind = 'info') {
  bannerEl.textContent = msg;
  bannerEl.className = `alert alert-${kind}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function byteLength(str) {
  return new TextEncoder().encode(String(str || '')).length;
}

function detectCourse(key) {
  const k = key.toLowerCase();
  if (k.includes('chem233')) return 'CHEM 233';
  if (k.includes('cpen211')) return 'CPEN 211';
  if (k.includes('cpsc259')) return 'CPSC 259';
  if (k.includes('jp101') || k.includes('japanese')) return 'JAPANESE 101';
  if (k.includes('elec201')) return 'ELEC 201';
  return 'Other';
}

function collectLocalProgress(includeDrawings = true) {
  const items = {};
  let totalBytes = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !ALLOWED_KEY_RE.test(key)) continue;
    let raw = localStorage.getItem(key);
    if (raw === null) continue;

    if (!includeDrawings) {
      try {
        const obj = JSON.parse(raw);
        const stripped = stripDrawingUrls(obj);
        raw = JSON.stringify(stripped);
      } catch {
        // non-JSON value, keep as-is
      }
    }

    items[key] = raw;
    totalBytes += byteLength(raw);
  }
  return { items, count: Object.keys(items).length, totalBytes };
}

function stripDrawingUrls(val) {
  if (Array.isArray(val)) return val.map(stripDrawingUrls);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (k === 'drawingDataUrl' && typeof v === 'string' && v.startsWith('data:image/')) {
        out[k] = '';
      } else {
        out[k] = stripDrawingUrls(v);
      }
    }
    return out;
  }
  return val;
}

function renderLocalSummary() {
  const { items, count, totalBytes } = collectLocalProgress(true);
  localSummaryEl.textContent = count
    ? `${count} saved module${count === 1 ? '' : 's'} · ${formatBytes(totalBytes)}`
    : '0 saved modules on this browser';

  const byCourse = new Map();
  for (const [key, raw] of Object.entries(items)) {
    const c = detectCourse(key);
    if (!byCourse.has(c)) byCourse.set(c, { count: 0, bytes: 0 });
    const entry = byCourse.get(c);
    entry.count++;
    entry.bytes += byteLength(raw);
  }

  if (!byCourse.size) {
    localCourseTbodyEl.innerHTML = '<tr><td colspan="3" style="color:var(--bs-muted);text-align:center;">No local progress saved in this browser yet.</td></tr>';
  } else {
    localCourseTbodyEl.innerHTML = Array.from(byCourse.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([course, info]) => `
        <tr>
          <td><span class="badge badge-course">${escapeHtml(course)}</span></td>
          <td>${info.count} module${info.count === 1 ? '' : 's'}</td>
          <td>${formatBytes(info.bytes)}</td>
        </tr>
      `).join('');
  }

  // Show Undo button if a session snapshot exists
  btnUndoRestore.classList.toggle('d-none', !sessionStorage.getItem(UNDO_SESSION_KEY));
}

async function refreshCloudSummary() {
  try {
    const data = await apiFetch('/api/user/progress?meta=1');
    const count = data.count || 0;
    const totalBytes = data.totalBytes || 0;

    cloudSummaryEl.textContent = count
      ? `${count} synced module${count === 1 ? '' : 's'} · ${formatBytes(totalBytes)}`
      : 'No cloud backup yet';
    cloudUpdatedEl.textContent = data.lastUpdatedAt
      ? `${data.lastUpdatedAt} UTC`
      : 'Never';
    cloudHeaderMetaEl.textContent = count ? `${count} synced` : 'Not synced yet';
    cloudDetailsSummaryEl.textContent = `View synced cloud modules (${count})`;

    const rows = Array.isArray(data.meta) ? data.meta : [];
    if (!rows.length) {
      cloudTableBodyEl.innerHTML = '<tr><td colspan="5" style="color:var(--bs-muted);text-align:center;">No cloud records yet.</td></tr>';
    } else {
      cloudTableBodyEl.innerHTML = rows.map((r) => `
        <tr>
          <td><span class="badge badge-course">${escapeHtml(detectCourse(r.storage_key))}</span></td>
          <td><code>${escapeHtml(r.storage_key)}</code></td>
          <td>${formatBytes(r.size_bytes)}</td>
          <td>${escapeHtml(r.updated_at || '—')}</td>
          <td style="text-align:right;">
            <button type="button" class="btn btn-outline-danger btn-sm" data-del-key="${escapeHtml(r.storage_key)}">Delete</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    cloudSummaryEl.textContent = 'Unavailable (offline or not signed in)';
    cloudHeaderMetaEl.textContent = 'Offline';
  }
}

function saveUndoSnapshot() {
  const { items } = collectLocalProgress(true);
  try {
    sessionStorage.setItem(UNDO_SESSION_KEY, JSON.stringify(items));
  } catch {}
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
  } catch {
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

function applyImportedItems(incomingItems, replaceAll = false) {
  saveUndoSnapshot();

  if (replaceAll) {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && ALLOWED_KEY_RE.test(k)) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
  }

  let applied = 0;
  for (const [key, val] of Object.entries(incomingItems || {})) {
    if (!ALLOWED_KEY_RE.test(key)) continue;
    const rawIncoming = typeof val === 'string' ? val : JSON.stringify(val);
    const finalVal = replaceAll ? rawIncoming : smartMergeLocal(localStorage.getItem(key), rawIncoming);
    localStorage.setItem(key, finalVal);
    applied++;
  }
  renderLocalSummary();
  return applied;
}

async function handleUploadCloud() {
  const btn = document.getElementById('btn-upload-cloud');
  const includeDrawings = document.getElementById('chk-include-drawings').checked;
  const { items, count } = collectLocalProgress(includeDrawings);

  if (!count) {
    showBanner('No local Parallelearn progress found on this browser to upload.', 'warning');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Uploading...';
  try {
    const res = await apiFetch('/api/user/progress', {
      method: 'POST',
      body: { items, replaceAll: false },
    });
    let msg = `Uploaded ${res.savedCount} module(s) (${formatBytes(res.totalBytes)}) to your cloud account.`;
    if (res.skippedCount > 0) {
      msg += ` (${res.skippedCount} item(s) skipped due to size/key limits.)`;
    }
    showBanner(msg, 'success');
    await refreshCloudSummary();
  } catch (err) {
    showBanner(err.message || 'Upload failed.', 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Upload Local Progress to Cloud';
  }
}

async function handleDownloadCloud(replaceAll) {
  const btn = document.getElementById(replaceAll ? 'btn-download-replace' : 'btn-download-merge');
  const origText = btn.textContent;

  if (replaceAll && !confirm('Replace ALL local Parallelearn progress on this browser with your cloud backup? (You can still click Undo right afterwards.)')) {
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Downloading...';
  try {
    const data = await apiFetch('/api/user/progress');
    if (!data.count || !data.items) {
      showBanner('Your cloud backup is currently empty. Upload progress from another device first.', 'warning');
      return;
    }
    const applied = applyImportedItems(data.items, replaceAll);
    showBanner(
      `${replaceAll ? 'Replaced local progress with' : 'Merged'} ${applied} module(s) from cloud. If needed, click "Undo Last Download" to restore your previous local state.`,
      'success'
    );
  } catch (err) {
    showBanner(err.message || 'Download failed.', 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = origText;
  }
}

function handleUndoRestore() {
  const raw = sessionStorage.getItem(UNDO_SESSION_KEY);
  if (!raw) return;
  try {
    const prev = JSON.parse(raw);
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && ALLOWED_KEY_RE.test(k)) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
    for (const [k, v] of Object.entries(prev)) {
      localStorage.setItem(k, v);
    }
    sessionStorage.removeItem(UNDO_SESSION_KEY);
    renderLocalSummary();
    showBanner('Restored your browser back to its pre-download state.', 'info');
  } catch {
    showBanner('Unable to undo restore.', 'danger');
  }
}

async function handleClearCloud() {
  if (!confirm('Delete ALL synced progress stored in your cloud account? Your local browser records will NOT be affected.')) {
    return;
  }
  try {
    await apiFetch('/api/user/progress', { method: 'DELETE' });
    showBanner('Cloud backup cleared. Local browser records remain untouched.', 'info');
    await refreshCloudSummary();
  } catch (err) {
    showBanner(err.message || 'Failed to clear cloud backup.', 'danger');
  }
}

function handleExportJson() {
  const { items, count } = collectLocalProgress(true);
  if (!count) {
    showBanner('No local progress found to export.', 'warning');
    return;
  }
  const payload = {
    app: 'ParallelLearn',
    version: 1,
    exportedAt: new Date().toISOString(),
    count,
    items,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  const day = new Date().toISOString().slice(0, 10);
  a.href = URL.createObjectURL(blob);
  a.download = `parallelearn-progress-${day}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  showBanner(`Exported ${count} module(s) to JSON file.`, 'success');
}

function handleImportJson(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      const incoming = parsed && typeof parsed.items === 'object' ? parsed.items : parsed;
      const applied = applyImportedItems(incoming, false);
      showBanner(`Imported and merged ${applied} module(s) from ${file.name}.`, 'success');
    } catch {
      showBanner('Invalid JSON backup file.', 'danger');
    }
  };
  reader.readAsText(file);
}

async function init() {
  renderLocalSummary();

  try {
    const { user } = await apiFetch('/api/auth/me');
    const navUser = document.getElementById('nav-username');
    const navBadge = document.getElementById('nav-role-badge');
    const navAdmin = document.getElementById('nav-admin-link');
    if (navUser) navUser.textContent = user.username;
    if (navBadge) renderRoleBadge(navBadge, user.role);
    if (navAdmin && user.role === 'admin') {
      navAdmin.classList.remove('d-none');
    }

    document.getElementById('prof-uid').textContent = user.email || '—';
    document.getElementById('prof-name').textContent = user.username || '—';
    const profRole = document.getElementById('prof-role');
    if (user.role === 'admin' || user.role === 'beta') {
      const roleSpan = document.createElement('span');
      renderRoleBadge(roleSpan, user.role);
      profRole.replaceChildren(roleSpan);
    } else {
      profRole.textContent = 'Student';
    }
  } catch {
    document.getElementById('prof-uid').textContent = 'Not signed in';
    document.getElementById('prof-name').textContent = '—';
  }

  await refreshCloudSummary();
  await loadNotificationSettings();
}

async function loadNotificationSettings() {
  const chk = document.getElementById('chk-email-notifications');
  const statusEl = document.getElementById('notif-save-status');
  if (!chk) return;
  try {
    const res = await apiFetch('/api/user/notification-settings');
    chk.checked = res.emailNotifications !== false;
    if (statusEl) statusEl.textContent = chk.checked ? 'Email notifications enabled' : 'Email notifications disabled';
  } catch {}
}

document.getElementById('btn-save-notifications')?.addEventListener('click', async () => {
  const chk = document.getElementById('chk-email-notifications');
  const btn = document.getElementById('btn-save-notifications');
  const statusEl = document.getElementById('notif-save-status');
  if (!chk || !btn) return;
  btn.disabled = true;
  btn.textContent = 'Saving...';
  try {
    const res = await apiFetch('/api/user/notification-settings', {
      method: 'PUT',
      body: { emailNotifications: chk.checked },
    });
    if (statusEl) statusEl.textContent = res.emailNotifications ? 'Email notifications enabled' : 'Email notifications disabled';
    showBanner('Notification settings saved.', 'success');
  } catch (err) {
    showBanner(err.message || 'Failed to save notification settings.', 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Notification Settings';
  }
});

document.getElementById('btn-upload-cloud').addEventListener('click', handleUploadCloud);
document.getElementById('btn-download-merge').addEventListener('click', () => handleDownloadCloud(false));
document.getElementById('btn-download-replace').addEventListener('click', () => handleDownloadCloud(true));
document.getElementById('btn-undo-restore').addEventListener('click', handleUndoRestore);
document.getElementById('btn-clear-cloud').addEventListener('click', handleClearCloud);
document.getElementById('btn-export-json').addEventListener('click', handleExportJson);
document.getElementById('file-import-json').addEventListener('change', handleImportJson);
document.getElementById('btn-refresh-all').addEventListener('click', () => {
  renderLocalSummary();
  refreshCloudSummary();
});

cloudTableBodyEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-del-key]');
  if (!btn) return;
  const key = btn.dataset.delKey;
  if (!confirm(`Delete cloud record "${key}"?`)) return;
  try {
    await apiFetch(`/api/user/progress?key=${encodeURIComponent(key)}`, { method: 'DELETE' });
    showBanner(`Deleted cloud record "${key}".`, 'info');
    await refreshCloudSummary();
  } catch (err) {
    showBanner(err.message || 'Delete failed.', 'danger');
  }
});

const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
  btnLogout.addEventListener('click', async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    location.href = '/index.html';
  });
}

init();
