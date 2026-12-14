/**
 * BlockHost - Backups & Restore Controller
 * Markup lives in views/backups.html.
 */

let pendingRestoreId = null;

function renderBackups() {
  const tbody = document.getElementById('backups-tbody');
  if (!tbody || !getActiveServer()) return;

  tbody.innerHTML = '';
  if (state.backups.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Zatím nebyly vytvořeny žádné zálohy.</td></tr>';
    return;
  }

  state.backups.forEach(bk => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Název zálohy"><strong>${escapeHtml(bk.name)}</strong></td>
      <td data-label="Datum a čas" style="color: var(--text-muted);">${escapeHtml(bk.date)}</td>
      <td data-label="Velikost"><strong>${escapeHtml(bk.size)}</strong></td>
      <td data-label="Typ"><span class="day-badge" style="color: var(--accent-green);">${escapeHtml(bk.type)}</span></td>
      <td data-label="Akce" class="table-actions">
        <div class="table-actions-group">
          <button class="btn btn-warning btn-sm" onclick="promptRestoreBackup('${bk.id}')">Obnovit</button>
          <button class="btn btn-secondary btn-sm" onclick="downloadBackup('${bk.id}')">Stáhnout</button>
          <button class="btn btn-secondary btn-sm" onclick="deleteBackup('${bk.id}')">Smazat</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function createBackup() {
  const targetServer = getActiveServer();
  const progressCard = document.getElementById('backup-progress-card');
  const progressBar = document.getElementById('backup-progress-bar');
  const progressText = document.getElementById('backup-progress-text');

  progressCard.style.display = 'block';
  let percent = 0;
  progressBar.style.width = '0%';
  progressText.textContent = '0%';
  addLog('INFO', '[BlockHost Backup] Zahajuji zálohování světa a konfigurace...', targetServer);

  const interval = setInterval(() => {
    percent = Math.min(100, percent + 15);
    progressBar.style.width = `${percent}%`;
    progressText.textContent = `${percent}%`;

    if (percent === 100) {
      clearInterval(interval);
      setTimeout(() => {
        progressCard.style.display = 'none';
        const now = new Date();
        const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);
        const newBackup = {
          id: `bk-${Date.now()}`,
          name: `Manual-Zaloha-${now.toLocaleDateString('cs-CZ').replace(/\./g, '-')}`,
          date: dateStr,
          size: `${Math.floor(400 + Math.random() * 80)} MB`,
          type: 'Manuální'
        };
        targetServer.backups.unshift(newBackup);
        addLog('INFO', `[BlockHost Backup] Záloha "${newBackup.name}" úspěšně vytvořena.`, targetServer);
        saveState();
        renderBackups();
        showToast(`Záloha "${newBackup.name}" (${targetServer.config.serverName}) byla dokončena!`);
      }, 500);
    }
  }, 200);
}

function promptRestoreBackup(id) {
  const bk = state.backups.find(b => b.id === id);
  if (!bk) return;

  pendingRestoreId = id;
  document.getElementById('restore-backup-desc').textContent =
    `Opravdu si přejete obnovit server ze zálohy "${bk.name}" (${bk.date}, ${bk.size})? Aktuální data budou nahrazena.`;
  openModal('modal-restore-backup');
}

function executeRestoreBackup() {
  closeModal('modal-restore-backup');
  if (!pendingRestoreId) return;

  const bk = state.backups.find(b => b.id === pendingRestoreId);
  pendingRestoreId = null;

  if (bk) {
    showToast(`Obnovuji data ze zálohy ${bk.name}...`);
    addLog('WARN', `[BlockHost Backup] Obnova dat ze zálohy: ${bk.name}`);
    restartServer();
  }
}

function downloadBackup(id) {
  const bk = state.backups.find(b => b.id === id);
  if (!bk) return;

  const content = `BlockHost Minecraft Backup Archive\nName: ${bk.name}\nDate: ${bk.date}\nSize: ${bk.size}\nStatus: Verified\n`;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${bk.name}.tar.gz`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`Stahování archivu ${bk.name}.tar.gz zahájeno.`);
}

function deleteBackup(id) {
  state.backups = state.backups.filter(b => b.id !== id);
  saveState();
  renderBackups();
  showToast('Záloha byla odstraněna.');
}
