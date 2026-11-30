async function loadContents() {
  const { contents } = await apiFetch('/api/contents');
  document.getElementById('admin-content-list').innerHTML = contents.map(c => {
    const isPublished = c.status === 'published';
    return `
      <tr>
        <td>${c.id}</td>
        <td>${escapeHtml(c.title)}</td>
        <td class="small text-muted">${escapeHtml(c.author_name)}</td>
        <td>
          <div class="d-flex gap-2">
            <select class="form-select form-select-sm w-auto" data-cid="${c.id}" data-field="status">
              <option value="draft"     ${c.status === 'draft' ? 'selected' : ''}>草稿 (仅管理员)</option>
              <option value="testing"   ${c.status === 'testing' ? 'selected' : ''}>测试中 (Beta+管理)</option>
              <option value="published" ${c.status === 'published' ? 'selected' : ''}>已发布</option>
              <option value="archived"  ${c.status === 'archived' ? 'selected' : ''}>已收回 (下架)</option>
            </select>
            <select class="form-select form-select-sm w-auto" data-cid="${c.id}" data-field="visibility">
              <option value="public"  ${c.visibility === 'public' ? 'selected' : ''}>公开</option>
              <option value="shared"  ${c.visibility === 'shared' ? 'selected' : ''}>白名单</option>
              <option value="private" ${c.visibility === 'private' ? 'selected' : ''}>私有</option>
            </select>
          </div>
        </td>
        <td class="text-end">
          ${isPublished
            ? `<button class="btn btn-outline-warning btn-sm" data-quick-cid="${c.id}" data-action="retract">一键收回</button>`
            : `<button class="btn btn-outline-success btn-sm" data-quick-cid="${c.id}" data-action="release">一键发布</button>`
          }
        </td>
      </tr>
    `;
  }).join('');
}

// 下拉框精细修改（状态 / 可见性）
document.getElementById('admin-content-list').addEventListener('change', async e => {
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

// 一键发布 / 一键收回
document.getElementById('admin-content-list').addEventListener('click', async e => {
  const cid = e.target.dataset.quickCid;
  const action = e.target.dataset.action;
  if (!cid || !action) return;

  const body = action === 'release'
    ? { status: 'published', visibility: 'public' }
    : { status: 'archived', visibility: 'private' };

  try {
    await apiFetch(`/api/contents/${cid}`, { method: 'PUT', body });
    await loadContents();
  } catch (err) {
    alert(err.message);
  }
});
