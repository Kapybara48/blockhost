/**
 * BlockHost - Players Management Controller
 * Markup lives in views/players.html.
 */

function renderPlayers() {
  if (!getActiveServer()) return;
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
      onlineTbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Žádní hráči nejsou online.</td></tr>';
    } else {
      activePlayers.forEach(player => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-label="Hráč">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 28px; height: 28px; border-radius: 4px; background: #27272e; border: 1px solid var(--accent-primary); display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.75rem; color: var(--accent-primary-bright); flex-shrink: 0;">
                ${escapeHtml(player.name.substring(0, 2).toUpperCase())}
              </div>
              <strong>${escapeHtml(player.name)}</strong>
            </div>
          </td>
          <td data-label="IP Adresa" style="color: var(--text-muted);">${escapeHtml(player.ip)}</td>
          <td data-label="Ping"><span style="color: ${player.ping < 40 ? 'var(--accent-green)' : 'var(--accent-amber)'};">${player.ping} ms</span></td>
          <td data-label="Role">${player.op ? '<span style="color: var(--accent-amber); font-weight: 700;">OP Admin</span>' : '<span style="color: var(--text-secondary);">Hráč</span>'}</td>
          <td data-label="Připojen od" style="color: var(--text-muted);">${escapeHtml(player.joined)}</td>
          <td data-label="Akce" class="table-actions">
            <div class="table-actions-group">
              <button class="btn btn-secondary btn-sm" onclick="togglePlayerOp('${escapeHtml(player.name)}')">${player.op ? 'Odebrat OP' : 'Dát OP'}</button>
              <button class="btn btn-secondary btn-sm" onclick="kickPlayer('${escapeHtml(player.name)}')">Kick</button>
              <button class="btn btn-danger btn-sm" onclick="banPlayerDirect('${escapeHtml(player.name)}')">Ban</button>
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
    if (state.whitelist.length === 0) {
      whitelistTbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 24px;">Whitelist je prázdný.</td></tr>';
    } else {
      state.whitelist.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-label="Herní jméno"><strong>${escapeHtml(item.name)}</strong></td>
          <td data-label="Datum přidání" style="color: var(--text-muted);">${escapeHtml(item.addedDate)}</td>
          <td data-label="Přidal"><span style="color: var(--accent-green);">${escapeHtml(item.addedBy)}</span></td>
          <td data-label="Akce" class="table-actions">
            <button class="btn btn-secondary btn-sm" onclick="removeWhitelist('${escapeHtml(item.name)}')">Odebrat</button>
          </td>
        `;
        whitelistTbody.appendChild(tr);
      });
    }
  }

  // Banlist
  if (banlistTbody) {
    banlistTbody.innerHTML = '';
    if (state.banlist.length === 0) {
      banlistTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Banlist je prázdný.</td></tr>';
    } else {
      state.banlist.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-label="Zabanovaný hráč"><strong style="color: var(--accent-red);">${escapeHtml(item.name)}</strong></td>
          <td data-label="Důvod banu">${escapeHtml(item.reason)}</td>
          <td data-label="Datum" style="color: var(--text-muted);">${escapeHtml(item.date)}</td>
          <td data-label="Uděleno kým">${escapeHtml(item.banner)}</td>
          <td data-label="Akce" class="table-actions">
            <button class="btn btn-secondary btn-sm" onclick="unbanPlayer('${escapeHtml(item.name)}')">Zrušit BAN (Unban)</button>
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
  const player = state.players.find(p => p.name === name);
  if (!player) return;

  player.online = false;
  addLog('INFO', `[Server] Kicked player ${name} from the server (by admin)`);
  saveState();
  renderAllViews();
  showToast(`Hráč ${name} byl vyhozen ze serveru.`);
}

function banPlayerDirect(name, reason = 'Zabanováno administrátorem') {
  const banReason = reason && reason.trim() ? reason.trim() : 'Zabanováno administrátorem';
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
  const player = state.players.find(p => p.name === name);
  if (!player) return;

  player.op = !player.op;
  addLog('INFO', `[Server] ${player.op ? 'Opped' : 'De-opped'} player ${name}`);
  saveState();
  renderPlayers();
  showToast(`Oprávnění OP pro hráče ${name} bylo ${player.op ? 'uděleno' : 'odebráno'}.`);
}

function removeWhitelist(name) {
  state.whitelist = state.whitelist.filter(w => w.name !== name);
  addLog('INFO', `[Server] Removed ${name} from whitelist`);
  saveState();
  renderPlayers();
  showToast(`Hráč ${name} byl odebrán z whitelistu.`);
}
