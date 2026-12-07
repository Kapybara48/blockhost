/**
 * BlockHost - Players Management View
 */
const PlayersView = {
  template() {
    return `
      <section class="view-section" id="view-players">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              Správa hráčů
            </h2>
            <div class="section-subtitle">Přehled připojených uživatelů, správa přístupových práv a trestů</div>
          </div>
          <button class="btn btn-primary" onclick="openModal('modal-add-player')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Přidat hráče na Whitelist / Ban
          </button>
        </div>

        <!-- Player Tabs -->
        <div style="display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;">
          <button class="btn btn-secondary active-tab" id="tab-btn-online" onclick="switchPlayerTab('online')">
            <span class="inline-dot" style="color: var(--accent-primary-bright);"></span>
            Online hráči (<span id="count-online-tab">4</span>)
          </button>
          <button class="btn btn-secondary" id="tab-btn-whitelist" onclick="switchPlayerTab('whitelist')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>
            Whitelist (<span id="count-whitelist-tab">6</span>)
          </button>
          <button class="btn btn-secondary" id="tab-btn-banlist" onclick="switchPlayerTab('banlist')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
            Banlist (<span id="count-banlist-tab">2</span>)
          </button>
        </div>

        <!-- Online Players Tab Content -->
        <div class="card" id="players-table-container">
          <div class="schedule-table-wrap">
            <table id="table-players">
              <thead>
                <tr>
                  <th>Hráč</th>
                  <th>IP Adresa</th>
                  <th>Ping</th>
                  <th>Role</th>
                  <th>Připojen od</th>
                  <th style="text-align: right;">Akce</th>
                </tr>
              </thead>
              <tbody id="online-players-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Whitelist Tab Content -->
        <div class="card" id="whitelist-table-container" style="display: none;">
          <div class="schedule-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Herní jméno</th>
                  <th>Datum přidání</th>
                  <th>Přidal</th>
                  <th style="text-align: right;">Akce</th>
                </tr>
              </thead>
              <tbody id="whitelist-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Banlist Tab Content -->
        <div class="card" id="banlist-table-container" style="display: none;">
          <div class="schedule-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Zabanovaný hráč</th>
                  <th>Důvod banu</th>
                  <th>Datum</th>
                  <th>Uděleno kým</th>
                  <th style="text-align: right;">Akce</th>
                </tr>
              </thead>
              <tbody id="banlist-tbody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;
  }
};

function renderPlayers() {
  const onlineTbody = document.getElementById('online-players-tbody');
  const whitelistTbody = document.getElementById('whitelist-tbody');
  const banlistTbody = document.getElementById('banlist-tbody');

  const onlineCount = state.serverStatus === 'online' ? state.players.filter(p => p.online).length : 0;
  document.getElementById('count-online-tab').textContent = onlineCount;
  document.getElementById('count-whitelist-tab').textContent = state.whitelist.length;
  document.getElementById('count-banlist-tab').textContent = state.banlist.length;

  // Online Players
  if (onlineTbody) {
    onlineTbody.innerHTML = '';
    const activePlayers = state.serverStatus === 'online' ? state.players.filter(p => p.online) : [];
    if (activePlayers.length === 0) {
      onlineTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Žádní hráči nejsou online.</td></tr>`;
    } else {
      activePlayers.forEach(player => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-label="Hráč">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 28px; height: 28px; border-radius: 4px; background: #27272e; border: 1px solid var(--accent-primary); display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.75rem; color: var(--accent-primary-bright); flex-shrink: 0;">
                ${player.name.substring(0, 2).toUpperCase()}
              </div>
              <strong>${player.name}</strong>
            </div>
          </td>
          <td data-label="IP Adresa" style="color: var(--text-muted);">${player.ip}</td>
          <td data-label="Ping"><span style="color: ${player.ping < 40 ? 'var(--accent-green)' : 'var(--accent-amber)'};">${player.ping} ms</span></td>
          <td data-label="Role">${player.op ? '<span style="color: var(--accent-amber); font-weight: 700;">OP Admin</span>' : '<span style="color: var(--text-secondary);">Hráč</span>'}</td>
          <td data-label="Připojen od" style="color: var(--text-muted);">${player.joined}</td>
          <td data-label="Akce" class="table-actions">
            <div class="table-actions-group">
              <button class="btn btn-secondary btn-sm" onclick="togglePlayerOp('${player.name}')">${player.op ? 'Odebrat OP' : 'Dát OP'}</button>
              <button class="btn btn-secondary btn-sm" onclick="kickPlayer('${player.name}')">Kick</button>
              <button class="btn btn-danger btn-sm" onclick="banPlayerDirect('${player.name}')">Ban</button>
            </div>
          </td>
        `;
        onlineTbody.appendChild(tr);
      });
    }
  }

  // Whitelist
  if (whitelistTbody) {
    whitelistTbody.innerHTML = '';
    state.whitelist.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td data-label="Herní jméno"><strong>${item.name}</strong></td>
        <td data-label="Datum přidání" style="color: var(--text-muted);">${item.addedDate}</td>
        <td data-label="Přidal"><span style="color: var(--accent-green);">${item.addedBy}</span></td>
        <td data-label="Akce" class="table-actions">
          <button class="btn btn-secondary btn-sm" onclick="removeWhitelist('${item.name}')">Odebrat</button>
        </td>
      `;
      whitelistTbody.appendChild(tr);
    });
  }

  // Banlist
  if (banlistTbody) {
    banlistTbody.innerHTML = '';
    if (state.banlist.length === 0) {
      banlistTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Banlist je prázdný.</td></tr>`;
    } else {
      state.banlist.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-label="Zabanovaný hráč"><strong style="color: var(--accent-red);">${item.name}</strong></td>
          <td data-label="Důvod banu">${item.reason}</td>
          <td data-label="Datum" style="color: var(--text-muted);">${item.date}</td>
          <td data-label="Uděleno kým">${item.banner}</td>
          <td data-label="Akce" class="table-actions">
            <button class="btn btn-secondary btn-sm" onclick="unbanPlayer('${item.name}')">Zrušit BAN (Unban)</button>
          </td>
        `;
        banlistTbody.appendChild(tr);
      });
    }
  }
}

function switchPlayerTab(tab, persist = true) {
  const validTab = ['online', 'whitelist', 'banlist'].includes(tab) ? tab : 'online';
  document.getElementById('tab-btn-online').classList.toggle('active-tab', validTab === 'online');
  document.getElementById('tab-btn-whitelist').classList.toggle('active-tab', validTab === 'whitelist');
  document.getElementById('tab-btn-banlist').classList.toggle('active-tab', validTab === 'banlist');

  document.getElementById('players-table-container').style.display = validTab === 'online' ? 'block' : 'none';
  document.getElementById('whitelist-table-container').style.display = validTab === 'whitelist' ? 'block' : 'none';
  document.getElementById('banlist-table-container').style.display = validTab === 'banlist' ? 'block' : 'none';

  if (persist) {
    appState.activePlayerTab = validTab;
    saveState();
  }
}

function kickPlayer(name) {
  const p = state.players.find(x => x.name === name);
  if (p) {
    p.online = false;
    addLog('INFO', `[Server] Kicked player ${name} from the server (by admin)`);
    saveState();
    renderAllViews();
    showToast(`Hráč ${name} byl vyhozen ze serveru.`);
  }
}

function banPlayerDirect(name, reason = 'Zabanováno administrátorem') {
  const banReason = (reason && reason.trim()) ? reason.trim() : 'Zabanováno administrátorem';
  kickPlayer(name);
  if (!state.banlist.find(b => b.name.toLowerCase() === name.toLowerCase())) {
    state.banlist.push({
      name,
      reason: banReason,
      date: new Date().toISOString().split('T')[0],
      banner: 'Admin'
    });
    addLog('WARN', `[Server] Banned player ${name}: ${banReason}`);
    saveState();
    renderAllViews();
    showToast(`Hráč ${name} byl zabanován.`, 'error');
  }
}

function unbanPlayer(name) {
  state.banlist = state.banlist.filter(b => b.name !== name);
  addLog('INFO', `[Server] Unbanned player ${name}`);
  saveState();
  renderAllViews();
  showToast(`Hráč ${name} byl odbanován.`);
}

function togglePlayerOp(name) {
  const p = state.players.find(x => x.name === name);
  if (p) {
    p.op = !p.op;
    addLog('INFO', `[Server] ${p.op ? 'Opped' : 'De-opped'} player ${name}`);
    saveState();
    renderPlayers();
    showToast(`Oprávnění OP pro hráče ${name} bylo ${p.op ? 'uděleno' : 'odebráno'}.`);
  }
}

function removeWhitelist(name) {
  state.whitelist = state.whitelist.filter(w => w.name !== name);
  addLog('INFO', `[Server] Removed ${name} from whitelist`);
  saveState();
  renderPlayers();
  showToast(`Hráč ${name} byl odebrán z whitelistu.`);
}
