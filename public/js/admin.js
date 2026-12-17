import { apiFetch, escapeHtml } from './api.js';

const contentsMap = new Map();
const selectedIds = new Set();
const expandedCourses = new Set();
let allContents = [];
let scheduleModal = null;
let pendingBatchIds = [];

function parseMeta(bodyJson) {
  try {
    return JSON.parse(bodyJson || '{}');
  } catch {
    return {};
  }
}

function extractCourseAndFolder(c, meta) {
  const rawPath = String(meta.path || '').replace(/^\/+/, '');
  const segs = rawPath.split('/').filter(Boolean);
  let course = meta.course || 'General';
  let folder = 'Top-Level';

  if (segs.length >= 2 && segs[0].toLowerCase() === 'courses') {
    course = meta.course || segs[1];
    if (segs.length >= 4) {
      folder = segs.slice(2, -1).map(s => {
        try { return decodeURIComponent(s); } catch { return s; }
      }).join(' / ');
    }
  }
  return { course, folder };
}

function toLocalInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatShortTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}

function renderScheduleBadge(c, meta) {
  if (c.status !== 'published') return '';
  const now = Date.now();
  const rel = meta.release_at ? Date.parse(meta.release_at) : null;
  const ret = meta.retract_at ? Date.parse(meta.retract_at) : null;

  if (rel && now < rel) {
    const endHint = ret ? ` – ${formatShortTime(meta.retract_at)}` : '';
    return `<div class="mt-1"><span class="badge bg-info text-dark">Scheduled · ${formatShortTime(meta.release_at)}${endHint}</span></div>`;
  }
  if (ret && now >= ret) {
    return `<div class="mt-1"><span class="badge bg-secondary">Auto-Closed · ${formatShortTime(meta.retract_at)}</span></div>`;
  }
  if (ret) {
    return `<div class="mt-1"><span class="badge bg-success">Open · Closes ${formatShortTime(meta.retract_at)}</span></div>`;
  }
  return `<div class="mt-1"><span class="badge bg-success">Open · Manual close</span></div>`;
}

function updateBatchBar() {
  const n = selectedIds.size;
  document.getElementById('batch-count').textContent = `${n} selected`;
  document.getElementById('btn-batch-schedule').disabled = n === 0;
  document.getElementById('btn-batch-retract').disabled = n === 0;
  document.getElementById('btn-batch-clear').disabled = n === 0;
}

function ensureScheduleModal() {
  if (document.getElementById('scheduleModal')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal fade" id="scheduleModal" tabindex="-1">
      <div class="modal-dialog">
        <form id="schedule-form" class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">Release &amp; Close Schedule: <span id="sched-title" class="fw-normal text-muted"></span></h6>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label small fw-semibold">Release Time (Open)</label>
              <div class="d-flex gap-3 mb-2">
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="releaseMode" id="rel-now" value="now" checked>
                  <label class="form-check-label small" for="rel-now">Release immediately</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="releaseMode" id="rel-sched" value="scheduled">
                  <label class="form-check-label small" for="rel-sched">Schedule release</label>
                </div>
              </div>
              <input type="datetime-local" id="sched-release-at" class="form-control form-control-sm d-none" />
            </div>

            <div class="mb-2">
              <label class="form-label small fw-semibold">Close Time (Retract)</label>
              <div class="d-flex gap-3 mb-2">
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="retractMode" id="ret-manual" value="manual" checked>
                  <label class="form-check-label small" for="ret-manual">Manual close</label>
                </div>
                <div class="form-check">
                  <input class="form-check-input" type="radio" name="retractMode" id="ret-sched" value="scheduled">
                  <label class="form-check-label small" for="ret-sched">Schedule auto-close</label>
                </div>
              </div>
              <input type="datetime-local" id="sched-retract-at" class="form-control form-control-sm d-none" />
            </div>

            <div class="mt-3 pt-2 border-top d-flex flex-column gap-1">
              <div class="form-check">
                <input class="form-check-input" type="checkbox" id="sched-notify-release">
                <label class="form-check-label small fw-semibold" for="sched-notify-release">
                  Notify students via in-app popup
                </label>
              </div>
              <div class="form-check">
                <input class="form-check-input" type="checkbox" id="sched-notify-email">
                <label class="form-check-label small fw-semibold" for="sched-notify-email">
                  Send release email notification now
                </label>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-light btn-sm" data-bs-dismiss="modal">Cancel</button>
            <button type="submit" id="btn-sched-submit" class="btn btn-primary btn-sm">Save &amp; Publish</button>
          </div>
        </form>
      </div>
    </div>
  `);

  const relInput = document.getElementById('sched-release-at');
  const retInput = document.getElementById('sched-retract-at');

  document.querySelectorAll('input[name="releaseMode"]').forEach(el => {
    el.addEventListener('change', () => {
      const isSched = document.getElementById('rel-sched').checked;
      relInput.classList.toggle('d-none', !isSched);
      relInput.required = isSched;
    });
  });

  document.querySelectorAll('input[name="retractMode"]').forEach(el => {
    el.addEventListener('change', () => {
      const isSched = document.getElementById('ret-sched').checked;
      retInput.classList.toggle('d-none', !isSched);
      retInput.required = isSched;
    });
  });

  document.getElementById('schedule-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!pendingBatchIds.length) return;

    const releaseAt = document.getElementById('rel-sched').checked
      ? new Date(relInput.value).toISOString()
      : null;
    const retractAt = document.getElementById('ret-sched').checked
      ? new Date(retInput.value).toISOString()
      : null;

    if (releaseAt && retractAt && Date.parse(retractAt) <= Date.parse(releaseAt)) {
      alert('Close time must be later than release time.');
      return;
    }

    const notifyChecked = Boolean(document.getElementById('sched-notify-release')?.checked);
    const emailChecked = Boolean(document.getElementById('sched-notify-email')?.checked);
    const notifyId = notifyChecked ? Date.now().toString(36) : null;

    const submitBtn = document.getElementById('btn-sched-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = `Saving (${pendingBatchIds.length})...`;

    try {
      const CHUNK = 8;
      for (let i = 0; i < pendingBatchIds.length; i += CHUNK) {
        const slice = pendingBatchIds.slice(i, i + CHUNK);
        await Promise.all(slice.map(cid => {
          const item = contentsMap.get(cid);
          if (!item) return Promise.resolve();
          const meta = parseMeta(item.body_json);
          meta.release_at = releaseAt;
          meta.retract_at = retractAt;
          meta.notify_release = notifyChecked;
          if (notifyId) meta.notify_id = notifyId;
          const nextVisibility = item.visibility === 'private' ? 'public' : item.visibility;
          return apiFetch(`/api/contents/${cid}`, {
            method: 'PUT',
            body: {
              status: 'published',
              visibility: nextVisibility,
              body_json: JSON.stringify(meta),
            },
          });
        }));
      }
      if (emailChecked) {
        const items = pendingBatchIds.map(id => {
          const c = contentsMap.get(id);
          if (!c) return null;
          const t = (c.title || '').split(' / ').pop();
          const m = parseMeta(c.body_json);
          const course = (m.course && m.course !== 'General') ? m.course : '';
          return { title: t, course, label: course ? `[${course}] ${t}` : t };
        }).filter(Boolean);
        const uniqueCourses = Array.from(new Set(items.map(i => i.course).filter(Boolean)));
        const courseTag = uniqueCourses.length === 1 ? ` (${uniqueCourses[0]})` : '';
        const titleTxt = items.length === 1
          ? `New Assessment Released: ${items[0].label}`
          : `${items.length} New Assessments Released${courseTag}`;
        const msgTxt = items.length === 1
          ? `${items[0].course ? `Course: ${items[0].course}\n` : ''}Assessment: ${items[0].title}\n\nA new assessment has been published on ParallelLearn.`
          : `The following assessments have been published on ParallelLearn:\n${items.map(i => '• ' + i.label).join('\n')}`;
        const singlePath = pendingBatchIds.length === 1
          ? encodeURI(String(parseMeta(contentsMap.get(pendingBatchIds[0])?.body_json).path || ''))
          : '';
        await apiFetch('/api/admin/notify', {
          method: 'POST',
          body: {
            target: pendingBatchIds.length === 1 ? 'content_audience' : 'all',
            contentId: pendingBatchIds.length === 1 ? pendingBatchIds[0] : 0,
            title: titleTxt,
            message: msgTxt,
            href: singlePath,
            sendPopup: false,
            sendEmail: true,
          },
        }).catch(() => {});
      }
      scheduleModal.hide();
      selectedIds.clear();
      await loadContents();
    } catch (err) {
      alert(err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save & Publish';
    }
  });

  scheduleModal = new bootstrap.Modal(document.getElementById('scheduleModal'));
}

function openScheduleModal(cids, label) {
  const ids = cids.map(Number).filter(id => contentsMap.has(id));
  if (!ids.length) return;
  pendingBatchIds = ids;
  ensureScheduleModal();

  const firstItem = contentsMap.get(ids[0]);
  const meta = ids.length === 1 ? parseMeta(firstItem.body_json) : {};
  document.getElementById('sched-title').textContent = label || (ids.length === 1 ? firstItem.title : `${ids.length} items`);

  const relInput = document.getElementById('sched-release-at');
  const retInput = document.getElementById('sched-retract-at');

  if (meta.release_at) {
    document.getElementById('rel-sched').checked = true;
    relInput.value = toLocalInputValue(meta.release_at);
    relInput.classList.remove('d-none');
    relInput.required = true;
  } else {
    document.getElementById('rel-now').checked = true;
    relInput.value = '';
    relInput.classList.add('d-none');
    relInput.required = false;
  }

  if (meta.retract_at) {
    document.getElementById('ret-sched').checked = true;
    retInput.value = toLocalInputValue(meta.retract_at);
    retInput.classList.remove('d-none');
    retInput.required = true;
  } else {
    document.getElementById('ret-manual').checked = true;
    retInput.value = '';
    retInput.classList.add('d-none');
    retInput.required = false;
  }

  const notifyCb = document.getElementById('sched-notify-release');
  if (notifyCb) notifyCb.checked = Boolean(meta.notify_release);
  const emailCb = document.getElementById('sched-notify-email');
  if (emailCb) emailCb.checked = false;

  scheduleModal.show();
}

async function retractItems(cids) {
  const ids = cids.map(Number).filter(id => contentsMap.has(id));
  if (!ids.length) return;
  if (ids.length > 1 && !confirm(`Retract ${ids.length} selected items (archive & set to private)?`)) return;

  try {
    const CHUNK = 8;
    for (let i = 0; i < ids.length; i += CHUNK) {
      const slice = ids.slice(i, i + CHUNK);
      await Promise.all(slice.map(cid => {
        const item = contentsMap.get(cid);
        const meta = parseMeta(item?.body_json);
        meta.release_at = null;
        meta.retract_at = null;
        return apiFetch(`/api/contents/${cid}`, {
          method: 'PUT',
          body: { status: 'archived', visibility: 'private', body_json: JSON.stringify(meta) },
        });
      }));
    }
    selectedIds.clear();
    await loadContents();
  } catch (err) {
    alert(err.message);
  }
}

function switchAdminPage(page) {
  const target = ['contents', 'dispatch'].includes(page) ? page : 'users';
  document.getElementById('page-users')?.classList.toggle('d-none', target !== 'users');
  document.getElementById('page-contents')?.classList.toggle('d-none', target !== 'contents');
  document.getElementById('page-dispatch')?.classList.toggle('d-none', target !== 'dispatch');
  document.querySelectorAll('[data-admin-page]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.adminPage === target);
  });
  try {
    const url = new URL(location.href);
    url.searchParams.set('page', target);
    history.replaceState(null, '', url.toString());
  } catch {}
}

document.querySelectorAll('[data-admin-page]').forEach(btn => {
  btn.addEventListener('click', () => switchAdminPage(btn.dataset.adminPage));
});

async function init() {
  try {
    const initialPage = new URLSearchParams(location.search).get('page');
    if (initialPage) switchAdminPage(initialPage);
    const { user } = await apiFetch('/api/auth/me');
    if (user.role !== 'admin') {
      alert('Access denied: Administrators only.');
      location.href = '/dashboard.html';
      return;
    }
    await Promise.all([loadUsers(), loadContents()]);
  } catch (err) {
    alert('Failed to load Admin Console: ' + err.message);
  }
}

let cachedUsers = [];
let presetTags = [];
const selectedUserIds = new Set();

function parseTagList(str) {
  return String(str || '').split(',').map(t => t.trim()).filter(Boolean);
}

function updateUserBatchBar() {
  const n = selectedUserIds.size;
  const cnt = document.getElementById('user-sel-count');
  if (cnt) cnt.textContent = `${n} selected`;
  const hasTag = Boolean(document.getElementById('batch-tag-select')?.value);
  const addBtn = document.getElementById('btn-batch-add-tag');
  const remBtn = document.getElementById('btn-batch-rem-tag');
  if (addBtn) addBtn.disabled = n === 0 || !hasTag;
  if (remBtn) remBtn.disabled = n === 0 || !hasTag;
}

function renderTagSelectors() {
  const tagSet = new Set(presetTags);
  for (const u of cachedUsers) {
    parseTagList(u.tags).forEach(t => tagSet.add(t));
  }
  const sortedTags = Array.from(tagSet).sort();

  const presetEl = document.getElementById('preset-tags-list');
  if (presetEl) {
    presetEl.innerHTML = sortedTags.map(t => `
      <span class="badge bg-light text-dark border d-inline-flex align-items-center gap-1">
        ${escapeHtml(t)}
        <button type="button" class="btn-close" style="font-size:0.55rem;" data-del-preset="${escapeHtml(t)}" aria-label="Remove preset"></button>
      </span>
    `).join('') || '<span class="small text-muted">None</span>';
  }

  const batchSel = document.getElementById('batch-tag-select');
  if (batchSel) {
    const prev = batchSel.value;
    batchSel.innerHTML = sortedTags.length
      ? sortedTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')
      : '<option value="">(No tags)</option>';
    if (sortedTags.includes(prev)) batchSel.value = prev;
  }

  for (const selId of ['notify-group-tag', 'dispatch-group-tag']) {
    const sel = document.getElementById(selId);
    if (sel) {
      sel.innerHTML = sortedTags.length
        ? sortedTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')
        : '<option value="">(No tags yet)</option>';
    }
  }
  updateUserBatchBar();
}

async function loadUsers() {
  const [{ users, allowRegistration }, tagData] = await Promise.all([
    apiFetch('/api/admin/users'),
    apiFetch('/api/admin/tags').catch(() => ({ presetTags: [] })),
  ]);
  cachedUsers = users || [];
  presetTags = tagData.presetTags || [];

  const regToggle = document.getElementById('toggle-allow-reg');
  if (regToggle) regToggle.checked = allowRegistration !== false;

  renderTagSelectors();

  const stuHtml = cachedUsers.map(u => `
    <label class="form-check small mb-1" style="cursor:pointer;">
      <input class="form-check-input" type="checkbox" value="${u.id}" data-notify-uid="${u.id}" />
      <span class="form-check-label">${escapeHtml(u.full_name ? `${u.full_name} (${u.username})` : u.username)} <span class="text-muted">${escapeHtml(u.tags ? `[${u.tags}]` : '')}</span></span>
    </label>
  `).join('');
  const stuListEl = document.getElementById('notify-student-list');
  if (stuListEl) stuListEl.innerHTML = stuHtml;

  const dispStuEl = document.getElementById('dispatch-selected-wrap');
  if (dispStuEl) {
    dispStuEl.innerHTML = cachedUsers.map(u => `
      <label class="form-check small mb-1" style="cursor:pointer;">
        <input class="form-check-input" type="checkbox" value="${u.id}" data-dispatch-uid="${u.id}" />
        <span class="form-check-label">${escapeHtml(u.full_name ? `${u.full_name} (${u.username})` : u.username)} <span class="text-muted">${escapeHtml(u.tags ? `[${u.tags}]` : '')}</span></span>
      </label>
    `).join('');
  }

  const allTagsSorted = Array.from(new Set([...presetTags, ...cachedUsers.flatMap(u => parseTagList(u.tags))])).sort();

  document.getElementById('admin-user-list').innerHTML = users.map(u => {
    const uTags = parseTagList(u.tags);
    const pills = uTags.map(t => `
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle d-inline-flex align-items-center gap-1">
        ${escapeHtml(t)}
        <button type="button" class="btn-close" style="font-size:0.5rem;" data-rem-tag-uid="${u.id}" data-rem-tag="${escapeHtml(t)}" aria-label="Remove"></button>
      </span>
    `).join('');
    const availTags = allTagsSorted.filter(t => !uTags.some(ut => ut.toLowerCase() === t.toLowerCase()));
    return `
    <tr>
      <td><input type="checkbox" class="form-check-input" data-select-uid="${u.id}" ${selectedUserIds.has(u.id) ? 'checked' : ''} /></td>
      <td>${u.id}</td>
      <td>${escapeHtml(u.username)} <div class="small text-muted">${escapeHtml(u.email)}</div></td>
      <td>
        <input type="text" class="form-control form-control-sm" data-fullname-uid="${u.id}"
               value="${escapeHtml(u.full_name || '')}" placeholder="Enter real name..." />
      </td>
      <td>
        <div class="d-flex flex-wrap align-items-center gap-1">
          ${pills}
          <select class="form-select form-select-sm w-auto py-0" style="font-size:0.78rem;" data-add-tag-uid="${u.id}">
            <option value="">+ Tag</option>
            ${availTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
          </select>
        </div>
      </td>
      <td>
        <select class="form-select form-select-sm w-auto" data-role-uid="${u.id}">
          ${['user', 'beta', 'admin'].map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
      </td>
      <td>${u.is_banned ? '<span class="badge bg-danger">Banned</span>' : '<span class="badge bg-success">Active</span>'}</td>
      <td class="text-end text-nowrap">
        <button class="btn btn-sm btn-outline-primary me-1"
                data-impersonate-uid="${u.id}"
                data-impersonate-name="${escapeHtml(u.full_name || u.username)}"
                ${u.is_banned ? 'disabled title="Banned account"' : ''}>
          View as
        </button>
        <button class="btn btn-sm ${u.is_banned ? 'btn-outline-success' : 'btn-outline-danger'}"
                data-ban-uid="${u.id}" data-next-ban="${u.is_banned ? 0 : 1}">
          ${u.is_banned ? 'Unban' : 'Ban'}
        </button>
      </td>
    </tr>
  `;
  }).join('');
}

document.getElementById('btn-add-preset-tag')?.addEventListener('click', async () => {
  const inp = document.getElementById('new-preset-tag');
  const tag = (inp?.value || '').trim();
  if (!tag) return;
  await apiFetch('/api/admin/tags', { method: 'POST', body: { action: 'add_preset', tag } });
  inp.value = '';
  await loadUsers();
});

document.getElementById('preset-tags-list')?.addEventListener('click', async e => {
  const tag = e.target.dataset.delPreset;
  if (!tag) return;
  await apiFetch('/api/admin/tags', { method: 'POST', body: { action: 'delete_preset', tag } });
  await loadUsers();
});

document.getElementById('chk-all-users')?.addEventListener('change', e => {
  if (e.target.checked) cachedUsers.forEach(u => selectedUserIds.add(u.id));
  else selectedUserIds.clear();
  document.querySelectorAll('[data-select-uid]').forEach(el => { el.checked = e.target.checked; });
  updateUserBatchBar();
});

document.getElementById('batch-tag-select')?.addEventListener('change', updateUserBatchBar);

document.getElementById('btn-batch-add-tag')?.addEventListener('click', async () => {
  const tag = document.getElementById('batch-tag-select')?.value;
  if (!tag || !selectedUserIds.size) return;
  await apiFetch('/api/admin/tags', { method: 'PUT', body: { action: 'batch_add', userIds: Array.from(selectedUserIds), tag } });
  await loadUsers();
});

document.getElementById('btn-batch-rem-tag')?.addEventListener('click', async () => {
  const tag = document.getElementById('batch-tag-select')?.value;
  if (!tag || !selectedUserIds.size) return;
  await apiFetch('/api/admin/tags', { method: 'PUT', body: { action: 'batch_remove', userIds: Array.from(selectedUserIds), tag } });
  await loadUsers();
});

document.getElementById('toggle-allow-reg')?.addEventListener('change', async e => {
  try {
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: { allowRegistration: e.target.checked },
    });
  } catch (err) {
    alert(err.message);
    e.target.checked = !e.target.checked;
  }
});

let addUserModal = null;
document.getElementById('btn-open-add-user')?.addEventListener('click', () => {
  if (!addUserModal) addUserModal = new bootstrap.Modal(document.getElementById('addUserModal'));
  document.getElementById('add-user-form')?.reset();
  addUserModal.show();
});

document.getElementById('add-user-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    await apiFetch('/api/admin/users', { method: 'POST', body });
    addUserModal?.hide();
    await loadUsers();
  } catch (err) {
    alert(err.message);
  }
});

let notifyModal = null;
function syncNotifyTargetUI(val) {
  document.getElementById('notify-group-wrap')?.classList.toggle('d-none', val !== 'group');
  document.getElementById('notify-selected-wrap')?.classList.toggle('d-none', val !== 'selected');
}

document.getElementById('btn-open-notify')?.addEventListener('click', () => {
  if (!notifyModal) notifyModal = new bootstrap.Modal(document.getElementById('sendNotifyModal'));
  document.getElementById('send-notify-form')?.reset();
  syncNotifyTargetUI('all');
  notifyModal.show();
});

document.getElementById('btn-notify-quick-all')?.addEventListener('click', () => {
  const sel = document.getElementById('notify-target');
  if (sel) { sel.value = 'all'; syncNotifyTargetUI('all'); }
});

document.getElementById('notify-target')?.addEventListener('change', e => {
  syncNotifyTargetUI(e.target.value);
});

document.getElementById('send-notify-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const target = fd.get('target') || 'all';
  const groupTag = String(fd.get('groupTag') || '').trim();
  const userIds = Array.from(document.querySelectorAll('[data-notify-uid]:checked')).map(el => Number(el.value));

  if (target === 'group' && !groupTag) {
    alert('Please select a tag/group.');
    return;
  }
  if (target === 'selected' && !userIds.length) {
    alert('Please check at least one student.');
    return;
  }

  const sendPopup = Boolean(document.getElementById('notify-ch-popup')?.checked);
  const sendEmail = Boolean(document.getElementById('notify-ch-email')?.checked);
  const messageType = String(fd.get('messageType') || 'assessment');
  const isAnnouncement = messageType === 'announcement';
  if (!sendPopup && !sendEmail) {
    alert('Please select at least one notification channel.');
    return;
  }
  const btn = document.getElementById('btn-send-notify-submit');
  btn.disabled = true;
  btn.textContent = 'Sending...';
  try {
    const res = await apiFetch('/api/admin/notify', {
      method: 'POST',
      body: {
        target,
        groupTag,
        userIds,
        messageType,
        isAnnouncement,
        title: fd.get('title'),
        message: fd.get('message'),
        href: fd.get('href'),
        sendPopup,
        sendEmail,
      },
    });
    notifyModal?.hide();
    alert(`Sent to ${res.recipients} recipient(s)! Popup: ${res.popupCount}, Email: ${res.emailCount}`);
  } catch (err) {
    alert(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send';
  }
});

function renderGroupedContents() {
  const container = document.getElementById('admin-content-groups');
  const courseFilter = document.getElementById('filter-course').value;
  const search = document.getElementById('filter-search').value.trim().toLowerCase();

  const filtered = allContents.filter(c => {
    const meta = parseMeta(c.body_json);
    const { course, folder } = extractCourseAndFolder(c, meta);
    if (courseFilter && course !== courseFilter) return false;
    if (search) {
      const hay = `${c.title} ${course} ${folder} ${meta.path || ''}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    container.innerHTML = '<div class="alert alert-light border text-center text-muted py-4">No matching content items.</div>';
    updateBatchBar();
    return;
  }

  // Group: Course -> Folder -> Items[]
  const courseMap = new Map();
  for (const c of filtered) {
    const meta = parseMeta(c.body_json);
    const { course, folder } = extractCourseAndFolder(c, meta);
    if (!courseMap.has(course)) courseMap.set(course, new Map());
    const fMap = courseMap.get(course);
    if (!fMap.has(folder)) fMap.set(folder, []);
    fMap.get(folder).push({ c, meta });
  }

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const sortedCourses = Array.from(courseMap.keys()).sort((a, b) => collator.compare(a, b));

  container.innerHTML = sortedCourses.map(course => {
    const fMap = courseMap.get(course);
    const courseIds = [];
    for (const arr of fMap.values()) arr.forEach(x => courseIds.push(x.c.id));
    const allCourseSel = courseIds.length > 0 && courseIds.every(id => selectedIds.has(id));

    const sortedFolders = Array.from(fMap.keys()).sort((a, b) => {
      if (a === 'Top-Level') return -1;
      if (b === 'Top-Level') return 1;
      return collator.compare(a, b);
    });

    const folderBlocks = sortedFolders.map(folder => {
      const items = fMap.get(folder).sort((a, b) => collator.compare(a.c.title, b.c.title));
      const folderIds = items.map(x => x.c.id);
      const allFolderSel = folderIds.length > 0 && folderIds.every(id => selectedIds.has(id));
      const folderIdsCsv = folderIds.join(',');

      const rows = items.map(({ c, meta }) => {
        const isPublished = c.status === 'published';
        const isChecked = selectedIds.has(c.id);
        const examMode = meta.exam_mode === 'single_attempt' ? 'single_attempt' : 'practice';
        const answersReleased = typeof meta.answers_released === 'boolean'
          ? meta.answers_released
          : examMode !== 'single_attempt';
        const examBadge = examMode === 'single_attempt'
          ? `<div class="mt-1 d-flex flex-wrap gap-1">
               <span class="badge bg-danger-subtle text-danger border border-danger-subtle">Exam · 1x</span>
               <span class="badge ${answersReleased ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'}">${answersReleased ? 'Answers Open' : 'Answers Held'}</span>
             </div>`
          : (!answersReleased ? `<div class="mt-1"><span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">Answers Held</span></div>` : '');
        return `
          <tr>
            <td style="width:36px;">
              <input type="checkbox" class="form-check-input" data-select-cid="${c.id}" ${isChecked ? 'checked' : ''} />
            </td>
            <td class="text-muted small" style="width:52px;">${c.id}</td>
            <td>
              <div class="fw-medium">${escapeHtml(c.title)}</div>
              ${renderScheduleBadge(c, meta)}
              ${examBadge}
            </td>
            <td class="small text-muted">${escapeHtml(c.author_name || '')}</td>
            <td>
              <div class="d-flex gap-2 flex-wrap">
                <select class="form-select form-select-sm w-auto" data-cid="${c.id}" data-field="status">
                  <option value="draft"     ${c.status === 'draft' ? 'selected' : ''}>Draft (Admin)</option>
                  <option value="testing"   ${c.status === 'testing' ? 'selected' : ''}>Testing (Beta+Admin)</option>
                  <option value="published" ${c.status === 'published' ? 'selected' : ''}>Published</option>
                  <option value="archived"  ${c.status === 'archived' ? 'selected' : ''}>Archived (Closed)</option>
                </select>
                <select class="form-select form-select-sm w-auto" data-cid="${c.id}" data-field="visibility">
                  <option value="public"  ${c.visibility === 'public' ? 'selected' : ''}>Public</option>
                  <option value="shared"  ${c.visibility === 'shared' ? 'selected' : ''}>Whitelist</option>
                  <option value="private" ${c.visibility === 'private' ? 'selected' : ''}>Private</option>
                </select>
              </div>
            </td>
            <td class="text-end text-nowrap">
              <button class="btn btn-outline-primary btn-sm" data-sched-cid="${c.id}">Schedule</button>
              <button class="btn btn-outline-secondary btn-sm ms-1" data-attempts-cid="${c.id}">Exam</button>
              ${isPublished
                ? `<button class="btn btn-outline-warning btn-sm ms-1" data-retract-cid="${c.id}">Retract</button>`
                : ''
              }
            </td>
          </tr>
        `;
      }).join('');

      return `
        <tr class="folder-header-row">
          <td>
            <input type="checkbox" class="form-check-input" data-select-group="${folderIdsCsv}" ${allFolderSel ? 'checked' : ''} title="Select entire folder" />
          </td>
          <td colspan="4">
            ${escapeHtml(folder)} <span class="badge bg-secondary ms-1">${items.length}</span>
          </td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2" data-sched-group="${folderIdsCsv}" data-group-label="${escapeHtml(course + ' / ' + folder)}">Schedule Folder</button>
            <button type="button" class="btn btn-outline-warning btn-sm py-0 px-2 ms-1" data-retract-group="${folderIdsCsv}">Retract Folder</button>
          </td>
        </tr>
        ${rows}
      `;
    }).join('');

    const courseIdsCsv = courseIds.join(',');
    const isOpen = Boolean(courseFilter || search || expandedCourses.has(course));
    return `
      <details class="course-details" data-course="${escapeHtml(course)}" ${isOpen ? 'open' : ''}>
        <summary class="course-summary">
          <div class="d-flex align-items-center gap-2">
            <span class="course-chevron" aria-hidden="true">&#9654;</span>
            <input type="checkbox" class="form-check-input m-0" data-select-group="${courseIdsCsv}" ${allCourseSel ? 'checked' : ''} onclick="event.stopPropagation()" title="Select entire course" />
            <span class="fw-semibold">${escapeHtml(course)}</span>
            <span class="badge bg-light text-dark">${courseIds.length} items</span>
          </div>
          <div class="d-flex align-items-center gap-2" onclick="event.stopPropagation()">
            <button type="button" class="btn btn-light btn-sm py-0 px-2" data-sched-group="${courseIdsCsv}" data-group-label="${escapeHtml(course)} (${courseIds.length} items)">Schedule Course</button>
            <button type="button" class="btn btn-outline-light btn-sm py-0 px-2" data-retract-group="${courseIdsCsv}">Retract Course</button>
          </div>
        </summary>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th style="width:36px;"></th>
                <th style="width:52px;">ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Status / Visibility</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>${folderBlocks}</tbody>
          </table>
        </div>
      </details>
    `;
  }).join('');

  updateBatchBar();
}

async function loadContents() {
  const { contents } = await apiFetch('/api/contents');
  allContents = contents || [];
  contentsMap.clear();
  const courses = new Set();

  for (const c of allContents) {
    contentsMap.set(c.id, c);
    const meta = parseMeta(c.body_json);
    courses.add(extractCourseAndFolder(c, meta).course);
  }

  const filterSelect = document.getElementById('filter-course');
  const prevVal = filterSelect.value;
  filterSelect.innerHTML = '<option value="">All Courses</option>' +
    Array.from(courses).sort().map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
  if (courses.has(prevVal)) filterSelect.value = prevVal;

  renderGroupedContents();
  populateDispatchFilters();
}

/* Events */
document.getElementById('filter-course').addEventListener('change', renderGroupedContents);
document.getElementById('filter-search').addEventListener('input', renderGroupedContents);

document.getElementById('btn-expand-all').addEventListener('click', () => {
  document.querySelectorAll('#admin-content-groups details.course-details').forEach(el => {
    el.open = true;
    if (el.dataset.course) expandedCourses.add(el.dataset.course);
  });
});
document.getElementById('btn-collapse-all').addEventListener('click', () => {
  expandedCourses.clear();
  document.querySelectorAll('#admin-content-groups details.course-details').forEach(el => {
    el.open = false;
  });
});

document.getElementById('admin-content-groups').addEventListener('toggle', e => {
  const el = e.target;
  if (el.tagName === 'DETAILS' && el.dataset.course) {
    if (el.open) expandedCourses.add(el.dataset.course);
    else expandedCourses.delete(el.dataset.course);
  }
}, true);

document.getElementById('btn-batch-schedule').addEventListener('click', () => {
  openScheduleModal(Array.from(selectedIds), `${selectedIds.size} selected items`);
});
document.getElementById('btn-batch-retract').addEventListener('click', () => {
  retractItems(Array.from(selectedIds));
});
document.getElementById('btn-batch-clear').addEventListener('click', () => {
  selectedIds.clear();
  renderGroupedContents();
  populateDispatchFilters();
});

document.getElementById('admin-user-list').addEventListener('change', async e => {
  const selUid = Number(e.target.dataset.selectUid);
  if (selUid) {
    if (e.target.checked) selectedUserIds.add(selUid);
    else selectedUserIds.delete(selUid);
    updateUserBatchBar();
    return;
  }

  const addTagUid = Number(e.target.dataset.addTagUid);
  if (addTagUid) {
    const tag = (e.target.value || '').trim();
    if (!tag) return;
    try {
      await apiFetch('/api/admin/tags', { method: 'PUT', body: { action: 'batch_add', userIds: [addTagUid], tag } });
      await loadUsers();
    } catch (err) {
      alert(err.message);
    }
    return;
  }

  const fullNameUid = Number(e.target.dataset.fullnameUid);
  if (fullNameUid) {
    try {
      await apiFetch('/api/admin/users', {
        method: 'PATCH',
        body: { user_id: fullNameUid, full_name: e.target.value },
      });
    } catch (err) {
      alert(err.message);
      await loadUsers();
    }
    return;
  }

  const tagsUid = Number(e.target.dataset.tagsUid);
  if (tagsUid) {
    try {
      await apiFetch('/api/admin/users', {
        method: 'PATCH',
        body: { user_id: tagsUid, tags: e.target.value },
      });
      await loadUsers();
    } catch (err) {
      alert(err.message);
      await loadUsers();
    }
    return;
  }

  const uid = Number(e.target.dataset.roleUid);
  if (!uid) return;
  try {
    await apiFetch('/api/admin/users', { method: 'PATCH', body: { user_id: uid, role: e.target.value } });
  } catch (err) {
    alert(err.message);
    await loadUsers();
  }
});

document.getElementById('admin-user-list').addEventListener('click', async e => {
  const impUid = Number(e.target.dataset.impersonateUid);
  if (impUid) {
    const label = e.target.dataset.impersonateName || `User #${impUid}`;
    if (!confirm(`Switch to "View as ${label}" mode? You can return to Admin anytime from the top banner.`)) return;
    try {
      await apiFetch('/api/admin/impersonate', {
        method: 'POST',
        body: { user_id: impUid },
      });
      location.href = '/dashboard.html';
    } catch (err) {
      alert(err.message);
    }
    return;
  }

  const remTagUid = Number(e.target.dataset.remTagUid);
  if (remTagUid && e.target.dataset.remTag) {
    try {
      await apiFetch('/api/admin/tags', {
        method: 'PUT',
        body: { action: 'batch_remove', userIds: [remTagUid], tag: e.target.dataset.remTag },
      });
      await loadUsers();
    } catch (err) {
      alert(err.message);
    }
    return;
  }

  const uid = Number(e.target.dataset.banUid);
  if (!uid) return;
  try {
    await apiFetch('/api/admin/users', {
      method: 'PATCH',
      body: { user_id: uid, is_banned: Number(e.target.dataset.nextBan) },
    });
    await loadUsers();
  } catch (err) {
    alert(err.message);
  }
});

// Send Exam / Dispatch Full-Page View
function populateDispatchFilters() {
  const courseSel = document.getElementById('dispatch-course');
  if (!courseSel) return;
  const courses = new Set();
  for (const c of allContents) {
    courses.add(extractCourseAndFolder(c, parseMeta(c.body_json)).course);
  }
  const prevC = courseSel.value;
  const sortedC = Array.from(courses).sort();
  courseSel.innerHTML = '<option value="">All Courses</option>' + sortedC.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if (sortedC.includes(prevC)) courseSel.value = prevC;
  populateDispatchTypes();
}

function populateDispatchTypes() {
  const courseVal = document.getElementById('dispatch-course')?.value || '';
  const typeSel = document.getElementById('dispatch-type');
  if (!typeSel) return;
  const types = new Set();
  for (const c of allContents) {
    const { course, folder } = extractCourseAndFolder(c, parseMeta(c.body_json));
    if (!courseVal || course === courseVal) types.add(folder);
  }
  const prevT = typeSel.value;
  const sortedT = Array.from(types).sort();
  typeSel.innerHTML = '<option value="">All Types</option>' + sortedT.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  if (sortedT.includes(prevT)) typeSel.value = prevT;
  renderDispatchContentList();
}

function renderDispatchContentList() {
  const listEl = document.getElementById('dispatch-content-list');
  if (!listEl) return;
  const courseVal = document.getElementById('dispatch-course')?.value || '';
  const typeVal = document.getElementById('dispatch-type')?.value || '';
  const term = (document.getElementById('dispatch-search')?.value || '').trim().toLowerCase();

  const filtered = allContents.filter(c => {
    const { course, folder } = extractCourseAndFolder(c, parseMeta(c.body_json));
    if (courseVal && course !== courseVal) return false;
    if (typeVal && folder !== typeVal) return false;
    if (term && !c.title.toLowerCase().includes(term)) return false;
    return true;
  });

  listEl.innerHTML = filtered.map(c => `
    <label class="form-check small mb-1" style="cursor:pointer;">
      <input class="form-check-input" type="checkbox" value="${c.id}" data-dispatch-cid="${c.id}" ${selectedIds.has(c.id) ? 'checked' : ''} />
      <span class="form-check-label">${escapeHtml(c.title)}</span>
    </label>
  `).join('') || '<div class="text-muted small">No matching assessments.</div>';
}

document.getElementById('dispatch-course')?.addEventListener('change', populateDispatchTypes);
document.getElementById('dispatch-type')?.addEventListener('change', renderDispatchContentList);
document.getElementById('dispatch-search')?.addEventListener('input', renderDispatchContentList);

document.getElementById('btn-dispatch-select-all')?.addEventListener('click', () => {
  document.querySelectorAll('[data-dispatch-cid]').forEach(el => { el.checked = true; });
});
document.getElementById('btn-dispatch-clear-all')?.addEventListener('click', () => {
  document.querySelectorAll('[data-dispatch-cid]').forEach(el => { el.checked = false; });
});

document.getElementById('dispatch-audience')?.addEventListener('change', e => {
  const val = e.target.value;
  document.getElementById('dispatch-group-wrap')?.classList.toggle('d-none', val !== 'group');
  document.getElementById('dispatch-selected-wrap')?.classList.toggle('d-none', val !== 'selected');
});

document.querySelectorAll('input[name="dispRelMode"]').forEach(el => {
  el.addEventListener('change', () => {
    const isSched = document.getElementById('disp-rel-sched')?.checked;
    const inp = document.getElementById('disp-rel-at');
    if (inp) { inp.classList.toggle('d-none', !isSched); inp.required = isSched; }
  });
});

document.querySelectorAll('input[name="dispRetMode"]').forEach(el => {
  el.addEventListener('change', () => {
    const isSched = document.getElementById('disp-ret-sched')?.checked;
    const inp = document.getElementById('disp-ret-at');
    if (inp) { inp.classList.toggle('d-none', !isSched); inp.required = isSched; }
  });
});

document.getElementById('dispatch-exam-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const contentIds = Array.from(document.querySelectorAll('[data-dispatch-cid]:checked')).map(el => Number(el.value));
  if (!contentIds.length) { alert('Please select at least one assessment.'); return; }

  const audience = document.getElementById('dispatch-audience')?.value || 'all';
  const groupTag = document.getElementById('dispatch-group-tag')?.value || '';
  const userIds = Array.from(document.querySelectorAll('[data-dispatch-uid]:checked')).map(el => Number(el.value));
  const releaseAt = document.getElementById('disp-rel-sched')?.checked ? new Date(document.getElementById('disp-rel-at').value).toISOString() : null;
  const retractAt = document.getElementById('disp-ret-sched')?.checked ? new Date(document.getElementById('disp-ret-at').value).toISOString() : null;
  const examMode = document.getElementById('dispatch-exam-mode')?.value || 'single_attempt';
  const answersReleased = document.getElementById('dispatch-answers')?.value === 'true';
  const sendPopup = Boolean(document.getElementById('dispatch-ch-popup')?.checked);
  const sendEmail = Boolean(document.getElementById('dispatch-ch-email')?.checked);

  const btn = document.getElementById('btn-dispatch-submit');
  btn.disabled = true;
  btn.textContent = 'Sending...';
  try {
    const res = await apiFetch('/api/admin/dispatch', {
      method: 'POST',
      body: { contentIds, audience, groupTag, userIds, releaseAt, retractAt, examMode, answersReleased, sendPopup, sendEmail },
    });
    selectedIds.clear();
    await loadContents();
    alert(`Published ${res.dispatchedCount} assessment(s) to ${res.recipientCount} student(s). Emails sent: ${res.emailCount}`);
  } catch (err) {
    alert(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send & Publish Exam';
  }
});

const contentGroupsEl = document.getElementById('admin-content-groups');

contentGroupsEl.addEventListener('change', async e => {
  if (e.target.dataset.selectCid) {
    const id = Number(e.target.dataset.selectCid);
    if (e.target.checked) selectedIds.add(id);
    else selectedIds.delete(id);
    updateBatchBar();
    return;
  }
  if (e.target.dataset.selectGroup !== undefined) {
    const ids = e.target.dataset.selectGroup.split(',').map(Number).filter(Boolean);
    ids.forEach(id => {
      if (e.target.checked) selectedIds.add(id);
      else selectedIds.delete(id);
    });
    renderGroupedContents();
    return;
  }

  const examModeCid = e.target.dataset.examModeCid;
  if (examModeCid) {
    const item = contentsMap.get(Number(examModeCid));
    if (!item) return;
    const meta = parseMeta(item.body_json);
    meta.exam_mode = e.target.value;
    if (meta.exam_mode === 'single_attempt' && typeof meta.answers_released !== 'boolean') {
      meta.answers_released = false;
    } else if (meta.exam_mode === 'practice' && typeof meta.answers_released !== 'boolean') {
      meta.answers_released = true;
    }
    try {
      await apiFetch(`/api/contents/${examModeCid}`, {
        method: 'PUT',
        body: { body_json: JSON.stringify(meta) },
      });
      await loadContents();
    } catch (err) {
      alert(err.message);
    }
    return;
  }

  const cid = e.target.dataset.cid;
  const field = e.target.dataset.field;
  if (!cid || !field) return;
  try {
    await apiFetch(`/api/contents/${cid}`, {
      method: 'PUT',
      body: { [field]: e.target.value },
    });
    await loadContents();
  } catch (err) {
    alert(err.message);
  }
});

let attemptsModal = null;
function ensureAttemptsModal() {
  if (attemptsModal) return attemptsModal;
  const el = document.createElement('div');
  el.className = 'modal fade';
  el.id = 'examAttemptsModal';
  el.tabIndex = -1;
  el.innerHTML = `
    <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="attempts-modal-title">Student Attempts</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body" id="attempts-modal-body">Loading...</div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-danger btn-sm me-auto" id="btn-reset-all-attempts">Reset All Students</button>
          <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(el);
  attemptsModal = new bootstrap.Modal(el);
  return attemptsModal;
}

async function openAttemptsModal(contentId) {
  const modal = ensureAttemptsModal();
  const item = contentsMap.get(contentId);
  document.getElementById('attempts-modal-title').textContent = `Exam Policy & Attempts — ${item?.title || '#' + contentId}`;
  const bodyEl = document.getElementById('attempts-modal-body');
  bodyEl.innerHTML = '<div class="text-muted py-3 text-center">Loading...</div>';
  modal.show();

  const refresh = async () => {
    try {
      const curItem = contentsMap.get(contentId);
      const curMeta = parseMeta(curItem?.body_json);
      const curMode = curMeta.exam_mode === 'single_attempt' ? 'single_attempt' : 'practice';
      const curAns = typeof curMeta.answers_released === 'boolean' ? curMeta.answers_released : curMode !== 'single_attempt';

      const policyBar = `
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 mb-3 bg-light border rounded">
          <div class="d-flex align-items-center gap-2">
            <label class="small fw-semibold mb-0">Mode:</label>
            <select id="modal-exam-mode" class="form-select form-select-sm w-auto">
              <option value="practice" ${curMode === 'practice' ? 'selected' : ''}>Unlimited Practice</option>
              <option value="single_attempt" ${curMode === 'single_attempt' ? 'selected' : ''}>Single Attempt (1x)</option>
            </select>
          </div>
          <div class="d-flex align-items-center gap-3 flex-wrap">
            <div class="form-check form-check-inline mb-0 small">
              <input class="form-check-input" type="checkbox" id="reset-ch-popup" checked />
              <label class="form-check-label" for="reset-ch-popup">Popup on Reset</label>
            </div>
            <div class="form-check form-check-inline mb-0 small">
              <input class="form-check-input" type="checkbox" id="reset-ch-email" checked />
              <label class="form-check-label" for="reset-ch-email">Email on Reset</label>
            </div>
            <button type="button" id="modal-toggle-ans" class="btn btn-sm ${curAns ? 'btn-success' : 'btn-warning'}">
              ${curAns ? 'Answers: Open' : 'Answers: Held'}
            </button>
          </div>
        </div>
      `;

      const { attempts, history = [] } = await apiFetch(`/api/admin/exams?contentId=${contentId}`);
      const examPath = curMeta.path ? encodeURI(curMeta.path) : '';

      const activeHtml = !attempts.length
        ? '<div class="alert alert-light border text-center text-muted mb-3">No active attempts recorded.</div>'
        : `
        <h6 class="fw-semibold mb-2">Active Attempts</h6>
        <div class="table-responsive mb-4">
          <table class="table table-sm table-hover align-middle mb-0">
            <thead class="table-light">
              <tr><th>Student</th><th>Status</th><th>Attempt #</th><th>Score</th><th>Started</th><th>Submitted</th><th class="text-end">Action</th></tr>
            </thead>
            <tbody>
              ${attempts.map(a => {
                const displayName = (a.full_name || '').trim() ? `${a.full_name} (${a.username})` : a.username;
                const reviewUrl = examPath ? `${examPath}?reviewAttemptId=${a.id}` : '';
                return `
                <tr>
                  <td><div class="fw-medium">${escapeHtml(displayName)}</div><div class="small text-muted">${escapeHtml(a.email)}</div></td>
                  <td><span class="badge ${a.status === 'submitted' ? 'bg-success' : 'bg-warning text-dark'}">${escapeHtml(a.status)}</span></td>
                  <td>${a.attempt_number}</td>
                  <td><strong>${a.score} / ${a.max_score}</strong></td>
                  <td class="small text-muted">${a.started_at_ms ? new Date(a.started_at_ms).toLocaleString() : '—'}</td>
                  <td class="small text-muted">${a.submitted_at_ms ? new Date(a.submitted_at_ms).toLocaleString() : '—'}</td>
                  <td class="text-end text-nowrap">
                    ${reviewUrl ? `<a href="${reviewUrl}" target="_blank" class="btn btn-outline-primary btn-sm me-1">View Exam</a>` : ''}
                    <button type="button" class="btn btn-outline-warning btn-sm me-1" data-reset-uid="${a.user_id}">Reset</button>
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-attempt-id="${a.id}">Delete</button>
                  </td>
                </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;

      const historyHtml = !history.length
        ? ''
        : `
        <h6 class="fw-semibold mb-2">Submission History (Preserved After Reset)</h6>
        <div class="table-responsive">
          <table class="table table-sm table-hover align-middle mb-0">
            <thead class="table-light">
              <tr><th>Student</th><th>Score</th><th>Recorded At</th><th class="text-end">Action</th></tr>
            </thead>
            <tbody>
              ${history.map(h => {
                const displayName = (h.full_name || '').trim() ? `${h.full_name} (${h.username})` : h.username;
                const reviewUrl = examPath ? `${examPath}?reviewSubmissionId=${h.id}` : '';
                return `
                <tr>
                  <td><div class="fw-medium">${escapeHtml(displayName)}</div><div class="small text-muted">${escapeHtml(h.email)}</div></td>
                  <td><strong>${h.score} / ${h.max_score}</strong></td>
                  <td class="small text-muted">${h.created_at ? new Date(h.created_at + 'Z').toLocaleString() : '—'}</td>
                  <td class="text-end text-nowrap">
                    ${reviewUrl ? `<a href="${reviewUrl}" target="_blank" class="btn btn-outline-primary btn-sm me-1">View Exam</a>` : ''}
                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-sub-id="${h.id}">Delete</button>
                  </td>
                </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;

      bodyEl.innerHTML = policyBar + activeHtml + historyHtml;

      document.getElementById('modal-exam-mode')?.addEventListener('change', async (ev) => {
        const curItem = contentsMap.get(contentId);
        const meta = parseMeta(curItem?.body_json);
        meta.exam_mode = ev.target.value;
        if (meta.exam_mode === 'single_attempt' && typeof meta.answers_released !== 'boolean') {
          meta.answers_released = false;
        } else if (meta.exam_mode === 'practice' && typeof meta.answers_released !== 'boolean') {
          meta.answers_released = true;
        }
        await apiFetch(`/api/contents/${contentId}`, { method: 'PUT', body: { body_json: JSON.stringify(meta) } });
        await loadContents();
        await refresh();
      });

      document.getElementById('modal-toggle-ans')?.addEventListener('click', async () => {
        const curItem = contentsMap.get(contentId);
        const meta = parseMeta(curItem?.body_json);
        const cur = typeof meta.answers_released === 'boolean' ? meta.answers_released : meta.exam_mode !== 'single_attempt';
        meta.answers_released = !cur;
        await apiFetch(`/api/contents/${contentId}`, { method: 'PUT', body: { body_json: JSON.stringify(meta) } });
        await loadContents();
        await refresh();
      });

      bodyEl.querySelectorAll('[data-reset-uid]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const uid = Number(btn.dataset.resetUid);
          if (!confirm('Reset this student\'s attempt? Their previous submission will be preserved in Submission History.')) return;
          const sendPopup = Boolean(document.getElementById('reset-ch-popup')?.checked);
          const sendEmail = Boolean(document.getElementById('reset-ch-email')?.checked);
          await apiFetch('/api/admin/exams', { method: 'POST', body: { action: 'reset_user', contentId, userId: uid, sendPopup, sendEmail } });
          await refresh();
        });
      });
      bodyEl.querySelectorAll('[data-del-attempt-id]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const attemptId = Number(btn.dataset.delAttemptId);
          if (!confirm('Permanently delete this active attempt record?')) return;
          await apiFetch('/api/admin/exams', { method: 'POST', body: { action: 'delete_attempt', contentId, attemptId } });
          await refresh();
        });
      });
      bodyEl.querySelectorAll('[data-del-sub-id]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const submissionId = Number(btn.dataset.delSubId);
          if (!confirm('Permanently delete this historical submission record?')) return;
          await apiFetch('/api/admin/exams', { method: 'POST', body: { action: 'delete_submission', contentId, submissionId } });
          await refresh();
        });
      });
    } catch (err) {
      bodyEl.innerHTML = `<div class="alert alert-danger mb-0">${escapeHtml(err.message)}</div>`;
    }
  };

  const resetAllBtn = document.getElementById('btn-reset-all-attempts');
  resetAllBtn.onclick = async () => {
    if (!confirm('Reset ALL students\' attempts for this assessment?')) return;
    const sendPopup = Boolean(document.getElementById('reset-ch-popup')?.checked);
    const sendEmail = Boolean(document.getElementById('reset-ch-email')?.checked);
    await apiFetch('/api/admin/exams', { method: 'POST', body: { action: 'reset_all', contentId, sendPopup, sendEmail } });
    await refresh();
  };

  await refresh();
}

contentGroupsEl.addEventListener('click', async e => {
  const toggleAnsCid = e.target.dataset.toggleAnsCid;
  if (toggleAnsCid) {
    const item = contentsMap.get(Number(toggleAnsCid));
    if (!item) return;
    const meta = parseMeta(item.body_json);
    const cur = typeof meta.answers_released === 'boolean'
      ? meta.answers_released
      : meta.exam_mode !== 'single_attempt';
    meta.answers_released = !cur;
    try {
      await apiFetch(`/api/contents/${toggleAnsCid}`, {
        method: 'PUT',
        body: { body_json: JSON.stringify(meta) },
      });
      await loadContents();
    } catch (err) {
      alert(err.message);
    }
    return;
  }

  const attemptsCid = e.target.dataset.attemptsCid;
  if (attemptsCid) {
    await openAttemptsModal(Number(attemptsCid));
    return;
  }

  const schedCid = e.target.dataset.schedCid;
  if (schedCid) {
    openScheduleModal([Number(schedCid)]);
    return;
  }

  const schedGroup = e.target.dataset.schedGroup;
  if (schedGroup) {
    const ids = schedGroup.split(',').map(Number).filter(Boolean);
    openScheduleModal(ids, e.target.dataset.groupLabel || `${ids.length} items`);
    return;
  }

  const retractCid = e.target.dataset.retractCid;
  if (retractCid) {
    await retractItems([Number(retractCid)]);
    return;
  }

  const retractGroup = e.target.dataset.retractGroup;
  if (retractGroup) {
    const ids = retractGroup.split(',').map(Number).filter(Boolean);
    await retractItems(ids);
  }
});

init();
