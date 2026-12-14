/**
 * BlockHost - Server File Manager Controller
 * Markup lives in views/files.html.
 */

let currentFilePath = '/';
let editingFileId = null;

function ensureServerFiles(server) {
  if (!server) return [];
  if (!Array.isArray(server.files)) {
    server.files = createDefaultServerFiles(server.config);
  }
  return server.files;
}

function isEditableFile(name) {
  return /\.(properties|txt|yml|yaml|json|log|cfg|conf|toml|md)$/i.test(name);
}

function formatFileSize(content, fallbackSize) {
  if (fallbackSize) return fallbackSize;
  const bytes = new Blob([content || '']).size;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function navigateToFolder(path) {
  currentFilePath = path || '/';
  renderFiles();
}

function renderFilesBreadcrumb() {
  const container = document.getElementById('files-breadcrumb');
  if (!container) return;

  const parts = currentFilePath.split('/').filter(Boolean);
  let html = `<button type="button" class="breadcrumb-btn ${parts.length === 0 ? 'active' : ''}" onclick="navigateToFolder('/')">/ home</button>`;

  let builtPath = '';
  parts.forEach((part, idx) => {
    builtPath += `/${part}`;
    const isLast = idx === parts.length - 1;
    html += `<span class="breadcrumb-sep">/</span>`;
    html += `<button type="button" class="breadcrumb-btn ${isLast ? 'active' : ''}" onclick="navigateToFolder('${escapeHtml(builtPath)}')">${escapeHtml(part)}</button>`;
  });

  container.innerHTML = html;
}

function renderFiles() {
  const server = getActiveServer();
  const tbody = document.getElementById('files-tbody');
  if (!server || !tbody) return;

  const files = ensureServerFiles(server);

  // Reset to root if current folder no longer exists on this server
  if (currentFilePath !== '/') {
    const parent = currentFilePath.substring(0, currentFilePath.lastIndexOf('/')) || '/';
    const name = currentFilePath.substring(currentFilePath.lastIndexOf('/') + 1);
    const exists = files.some(f => f.type === 'folder' && f.path === parent && f.name === name);
    if (!exists) currentFilePath = '/';
  }

  renderFilesBreadcrumb();

  const items = files
    .filter(f => f.path === currentFilePath)
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  const countLabel = document.getElementById('files-count-label');
  if (countLabel) {
    countLabel.textContent = `${items.length} ${items.length === 1 ? 'položka' : items.length < 5 ? 'položky' : 'položek'}`;
  }

  tbody.innerHTML = '';

  // Parent directory row ("..")
  if (currentFilePath !== '/') {
    const parentPath = currentFilePath.substring(0, currentFilePath.lastIndexOf('/')) || '/';
    const upRow = document.createElement('tr');
    upRow.innerHTML = `
      <td data-label="Název">
        <button type="button" class="file-name-btn" onclick="navigateToFolder('${escapeHtml(parentPath)}')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          <strong>.. (Zpět)</strong>
        </button>
      </td>
      <td data-label="Velikost" style="color: var(--text-muted);">—</td>
      <td data-label="Upraveno" style="color: var(--text-muted);">—</td>
      <td data-label="Akce" class="table-actions"></td>
    `;
    tbody.appendChild(upRow);
  }

  if (items.length === 0) {
    const emptyRow = document.createElement('tr');
    emptyRow.innerHTML = '<td colspan="4" style="text-align: center; color: var(--text-muted); padding: 24px;">Tato složka je prázdná.</td>';
    tbody.appendChild(emptyRow);
    return;
  }

  items.forEach(item => {
    const tr = document.createElement('tr');
    const isFolder = item.type === 'folder';
    const nextPath = currentFilePath === '/' ? `/${item.name}` : `${currentFilePath}/${item.name}`;
    const editable = !isFolder && isEditableFile(item.name);

    const iconSvg = isFolder
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>';

    const nameCell = isFolder
      ? `<button type="button" class="file-name-btn" onclick="navigateToFolder('${escapeHtml(nextPath)}')">${iconSvg} <strong>${escapeHtml(item.name)}/</strong></button>`
      : editable
        ? `<button type="button" class="file-name-btn" onclick="openFileEditor('${item.id}')">${iconSvg} <span>${escapeHtml(item.name)}</span></button>`
        : `<span class="file-name-btn static">${iconSvg} <span>${escapeHtml(item.name)}</span></span>`;

    tr.innerHTML = `
      <td data-label="Název">${nameCell}</td>
      <td data-label="Velikost" style="color: var(--text-muted);">${isFolder ? 'Složka' : formatFileSize(item.content, item.size)}</td>
      <td data-label="Upraveno" style="color: var(--text-muted);">${escapeHtml(item.modified)}</td>
      <td data-label="Akce" class="table-actions">
        <div class="table-actions-group">
          ${editable ? `<button class="btn btn-secondary btn-sm" onclick="openFileEditor('${item.id}')">Upravit</button>` : ''}
          ${!isFolder ? `<button class="btn btn-secondary btn-sm" onclick="downloadServerFile('${item.id}')">Stáhnout</button>` : ''}
          <button class="btn btn-secondary btn-sm" onclick="deleteServerFile('${item.id}')">Smazat</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function openFileEditor(fileId) {
  const files = ensureServerFiles(getActiveServer());
  const file = files.find(f => f.id === fileId);
  if (!file) return;

  editingFileId = fileId;
  document.getElementById('edit-file-title').textContent = `Úprava souboru: ${file.name}`;
  document.getElementById('edit-file-content').value = file.content || '';
  openModal('modal-edit-file');
}

function saveEditedFile() {
  const server = getActiveServer();
  if (!server || !editingFileId) return;

  const files = ensureServerFiles(server);
  const file = files.find(f => f.id === editingFileId);
  if (!file) return;

  file.content = document.getElementById('edit-file-content').value;
  file.modified = new Date().toISOString().replace('T', ' ').substring(0, 16);
  delete file.size;

  saveState();
  closeModal('modal-edit-file');
  renderFiles();
  addLog('INFO', `[Files] Uložen soubor ${file.path === '/' ? '' : file.path}/${file.name}`);
  showToast(`Soubor "${file.name}" byl uložen.`);
}

function openCreateFileModal(type) {
  document.getElementById('create-file-type').value = type;
  document.getElementById('create-file-title').textContent = type === 'folder' ? 'Vytvořit novou složku' : 'Vytvořit nový soubor';
  document.getElementById('create-file-name').value = '';
  document.getElementById('create-file-name').placeholder = type === 'folder' ? 'např. datapacks' : 'např. motd.txt';
  openModal('modal-create-file');
}

function confirmCreateFile() {
  const server = getActiveServer();
  if (!server) return;

  const type = document.getElementById('create-file-type').value;
  const name = document.getElementById('create-file-name').value.trim().replace(/[\\/]/g, '');

  if (!name) {
    showToast('Zadejte prosím název.', 'error');
    return;
  }

  const files = ensureServerFiles(server);
  if (files.some(f => f.path === currentFilePath && f.name.toLowerCase() === name.toLowerCase())) {
    showToast(`Položka "${name}" již v této složce existuje.`, 'error');
    return;
  }

  const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
  files.push({
    id: `file-${Date.now()}`,
    path: currentFilePath,
    name,
    type,
    modified: now,
    content: type === 'file' ? '' : undefined
  });

  saveState();
  closeModal('modal-create-file');
  renderFiles();
  showToast(`${type === 'folder' ? 'Složka' : 'Soubor'} "${name}" vytvořen.`);
}

function downloadServerFile(fileId) {
  const files = ensureServerFiles(getActiveServer());
  const file = files.find(f => f.id === fileId);
  if (!file) return;

  const blob = new Blob([file.content || 'Binary JAR / Data file'], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`Stahování souboru ${file.name} zahájeno.`);
}

function deleteServerFile(fileId) {
  const server = getActiveServer();
  if (!server) return;

  const files = ensureServerFiles(server);
  const target = files.find(f => f.id === fileId);
  if (!target) return;

  if (!confirm(`Opravdu chcete smazat "${target.name}"?`)) return;

  const fullPath = target.path === '/' ? `/${target.name}` : `${target.path}/${target.name}`;
  server.files = files.filter(f => {
    if (f.id === fileId) return false;
    if (target.type === 'folder' && (f.path === fullPath || f.path.startsWith(`${fullPath}/`))) return false;
    return true;
  });

  saveState();
  renderFiles();
  showToast(`Položka "${target.name}" byla smazána.`, 'warning');
}
