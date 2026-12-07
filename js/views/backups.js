/**
 * BlockHost - Backups & Restore View
 */
const BackupsView = {
  template() {
    return `
      <section class="view-section" id="view-backups">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              Zálohování a obnova dat
            </h2>
            <div class="section-subtitle">Správa archivů světů a konfigurací s obnovou na jedno kliknutí</div>
          </div>
          <button class="btn btn-primary" id="btn-create-backup">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline></svg>
            Vytvořit zálohu nyní
          </button>
        </div>

        <div id="backup-progress-card" class="card" style="display: none; margin-bottom: 20px; border-color: var(--accent-green);">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <strong style="color: var(--accent-green);">Vytvářím zálohu serveru...</strong>
            <span id="backup-progress-text">45%</span>
          </div>
          <div class="progress-track">
            <div class="progress-bar" id="backup-progress-bar" style="width: 45%;"></div>
          </div>
        </div>

        <div class="card">
          <div class="schedule-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Název zálohy</th>
                  <th>Datum a čas</th>
                  <th>Velikost</th>
                  <th>Typ</th>
                  <th style="text-align: right;">Akce</th>
                </tr>
              </thead>
              <tbody id="backups-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;
  }
};

function renderBackups() {
  const tbody = document.getElementById('backups-tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (state.backups.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Zatím nebyly vytvořeny žádné zálohy.</td></tr>`;
    return;
  }

  state.backups.forEach(bk => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Název zálohy"><strong>${bk.name}</strong></td>
      <td data-label="Datum a čas" style="color: var(--text-muted);">${bk.date}</td>
      <td data-label="Velikost"><strong>${bk.size}</strong></td>
      <td data-label="Typ"><span class="day-badge" style="color: var(--accent-green);">${bk.type}</span></td>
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
    percent += 15;
    if (percent > 100) percent = 100;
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

let pendingRestoreId = null;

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

  const dummyContent = `BlockHost Minecraft Backup Archive\nName: ${bk.name}\nDate: ${bk.date}\nSize: ${bk.size}\nStatus: Verified\n`;
  const blob = new Blob([dummyContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${bk.name}.tar.gz`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Stahování archivu ${bk.name}.tar.gz zahájeno.`);
}

function deleteBackup(id) {
  state.backups = state.backups.filter(b => b.id !== id);
  saveState();
  renderBackups();
  showToast('Záloha byla odstraněna.');
}
