/**
 * BlockHost - Application Bootstrap, Component Mounting & Event Wiring
 */

function mountComponents() {
  const sidebarMount = document.getElementById('sidebar-mount');
  const headerMount = document.getElementById('header-mount');
  const contentArea = document.getElementById('content-area');
  const modalsMount = document.getElementById('modals-mount');

  if (sidebarMount) {
    sidebarMount.outerHTML = SidebarComponent.template();
  }

  if (headerMount) {
    headerMount.outerHTML = HeaderComponent.template();
  }

  if (contentArea) {
    contentArea.innerHTML = [
      DashboardView.template(),
      ProfilesView.template(),
      SchedulerView.template(),
      PlayersView.template(),
      ConfigView.template(),
      BackupsView.template(),
      ConsoleView.template()
    ].join('\n');
  }

  if (modalsMount) {
    modalsMount.innerHTML = ModalsComponent.template();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  mountComponents();
  setupNavigation();
  setupEventListeners();
  renderAllViews();
  switchView(appState.activeView || 'dashboard', false);
  switchPlayerTab(appState.activePlayerTab || 'online', false);
  startSimulationTicker();
  updateRawConfigPreview();
});

function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const viewId = btn.getAttribute('data-view');
      switchView(viewId);
    });
  });

  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const sidebar = document.getElementById('sidebar');
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }
}

function switchView(viewId, persist = true) {
  const validViews = ['dashboard', 'profiles', 'scheduler', 'players', 'config', 'backups', 'console'];
  const targetView = validViews.includes(viewId) ? viewId : 'dashboard';

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === targetView);
  });

  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.toggle('active', sec.id === `view-${targetView}`);
  });

  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.remove('open');

  if (persist) {
    appState.activeView = targetView;
    saveState();
  }

  if (targetView === 'console') {
    scrollConsoleToBottom();
  }
}

function closeServerSwitcher() {
  const wrap = document.getElementById('server-switcher-wrap');
  const trigger = document.getElementById('server-switcher-trigger');
  if (wrap) wrap.classList.remove('open');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
}

function renderServerSelector() {
  const list = document.getElementById('server-switcher-list');
  const countPill = document.getElementById('server-count-pill');
  const deleteBtn = document.getElementById('btn-delete-server');
  if (!list) return;

  if (countPill) countPill.textContent = appState.servers.length;

  list.innerHTML = '';
  appState.servers.forEach(srv => {
    const isActive = srv.id === appState.activeServerId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `server-option ${isActive ? 'active' : ''}`;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    btn.innerHTML = `
      <span class="server-option-dot ${srv.serverStatus}"></span>
      <div class="server-option-info">
        <div class="server-option-name">${escapeHtml(srv.config.serverName)}</div>
        <div class="server-option-meta">${escapeHtml(srv.config.core)} · :${srv.config.port}</div>
      </div>
      ${isActive ? '<svg class="server-option-check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
    `;
    btn.addEventListener('click', () => {
      closeServerSwitcher();
      if (!isActive) switchServer(srv.id);
    });
    list.appendChild(btn);
  });

  if (deleteBtn) {
    deleteBtn.disabled = appState.servers.length <= 1;
  }
}

function switchServer(serverId) {
  const target = appState.servers.find(s => s.id === serverId);
  if (!target) return;
  appState.activeServerId = target.id;
  saveState();
  renderAllViews();
  updateRawConfigPreview();
  showToast(`Přepnuto na server "${target.config.serverName}".`);
}

function deleteCurrentServer() {
  if (appState.servers.length <= 1) {
    showToast('Nelze smazat poslední zbývající server.', 'warning');
    return;
  }

  const current = getActiveServer();
  const confirmed = confirm(`Opravdu chcete trvale smazat server "${current.config.serverName}"?`);
  if (!confirmed) return;

  appState.servers = appState.servers.filter(s => s.id !== current.id);
  appState.activeServerId = appState.servers[0].id;
  saveState();
  renderAllViews();
  updateRawConfigPreview();
  showToast(`Server "${current.config.serverName}" byl smazán.`, 'warning');
}

function renderAllViews() {
  renderServerSelector();
  renderHeaderAndMetrics();
  renderProfiles();
  renderScheduler();
  renderPlayers();
  renderConfigForm();
  renderBackups();
  renderConsoleLogs();
  checkActiveEvent();
}

function setupEventListeners() {
  // Custom Number Steppers (- / +)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.stepper-btn');
    if (!btn) return;
    const stepper = btn.closest('.number-stepper');
    const input = stepper && stepper.querySelector('input[type="number"]');
    if (!input) return;

    const delta = parseFloat(btn.getAttribute('data-step')) || 1;
    const stepAttr = parseFloat(input.step) || 1;
    const min = input.min !== '' ? parseFloat(input.min) : -Infinity;
    const max = input.max !== '' ? parseFloat(input.max) : Infinity;
    const current = parseFloat(input.value);
    const base = isNaN(current) ? (isFinite(min) ? min : 0) : current;
    const next = Math.min(max, Math.max(min, base + delta * stepAttr));

    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // Custom Server Switcher & Multi-Server Actions
  const switcherWrap = document.getElementById('server-switcher-wrap');
  const switcherTrigger = document.getElementById('server-switcher-trigger');
  if (switcherWrap && switcherTrigger) {
    switcherTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = switcherWrap.classList.toggle('open');
      switcherTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!switcherWrap.contains(e.target)) {
        closeServerSwitcher();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeServerSwitcher();
    });
  }

  const btnOpenCreateServer = document.getElementById('btn-open-create-server');
  if (btnOpenCreateServer) {
    btnOpenCreateServer.addEventListener('click', () => {
      closeServerSwitcher();
      document.getElementById('new-server-name').value = '';
      document.getElementById('new-server-port').value = getNextAvailablePort();
      openModal('modal-create-server');
    });
  }

  const btnDeleteServer = document.getElementById('btn-delete-server');
  if (btnDeleteServer) {
    btnDeleteServer.addEventListener('click', () => {
      closeServerSwitcher();
      deleteCurrentServer();
    });
  }

  const btnConfirmCreateServer = document.getElementById('btn-confirm-create-server');
  if (btnConfirmCreateServer) {
    btnConfirmCreateServer.addEventListener('click', () => {
      const name = document.getElementById('new-server-name').value.trim();
      const core = document.getElementById('new-server-core').value;
      const profileId = document.getElementById('new-server-profile').value;
      const gamemode = document.getElementById('new-server-gamemode').value;
      const difficulty = document.getElementById('new-server-difficulty').value;
      const maxPlayers = parseInt(document.getElementById('new-server-max-players').value, 10) || 20;
      const port = parseInt(document.getElementById('new-server-port').value, 10);
      const startImmediately = document.getElementById('new-server-autostart').checked;

      if (!name) {
        showToast('Zadejte prosím název nového serveru.', 'error');
        return;
      }

      if (isNaN(port) || port < 1024 || port > 65535) {
        showToast('Port musí být číslo mezi 1024 a 65535.', 'error');
        return;
      }

      const conflictingServer = findServerByPort(port);
      if (conflictingServer) {
        showToast(`Port ${port} je již obsazen serverem "${conflictingServer.config.serverName}". Zvolte jiný port.`, 'error');
        return;
      }

      const newServer = createNewServerObject({
        name,
        core,
        profileId,
        gamemode,
        difficulty,
        maxPlayers,
        port,
        startImmediately
      });

      appState.servers.push(newServer);
      appState.activeServerId = newServer.id;
      saveState();
      closeModal('modal-create-server');
      renderAllViews();
      updateRawConfigPreview();
      switchView('dashboard');
      showToast(`Nový server "${name}" byl úspěšně vytvořen!`);
    });
  }

  // Top control buttons
  document.getElementById('btn-start').addEventListener('click', startServer);
  document.getElementById('btn-stop').addEventListener('click', stopServer);
  document.getElementById('btn-restart').addEventListener('click', restartServer);
  document.getElementById('btn-quick-refresh').addEventListener('click', () => {
    renderAllViews();
    showToast('Data byla aktualizována.');
  });

  // End active event button
  document.getElementById('btn-end-event').addEventListener('click', () => {
    if (state.activeEvent) {
      const orig = state.activeEvent.originalProfileId;
      state.activeEvent = null;
      activateProfile(orig, false);
      showToast('Herní event byl předčasně ukončen.', 'warning');
    }
  });

  // Save Config Button
  document.getElementById('btn-save-config').addEventListener('click', () => {
    const newPort = parseInt(document.getElementById('cfg-port').value, 10);
    if (isNaN(newPort) || newPort < 1024 || newPort > 65535) {
      showToast('Port musí být číslo mezi 1024 a 65535.', 'error');
      return;
    }

    const conflictingServer = findServerByPort(newPort, getActiveServer().id);
    if (conflictingServer) {
      showToast(`Port ${newPort} je již obsazen serverem "${conflictingServer.config.serverName}". Zvolte jiný port.`, 'error');
      return;
    }

    state.config.motd = document.getElementById('cfg-motd').value;
    state.config.serverName = document.getElementById('cfg-name').value;
    state.config.core = document.getElementById('cfg-core').value;
    state.config.gamemode = document.getElementById('cfg-gamemode').value;
    state.config.difficulty = document.getElementById('cfg-difficulty').value;
    state.config.maxPlayers = parseInt(document.getElementById('cfg-max-players').value, 10) || 40;
    state.config.port = newPort;
    state.config.pvp = document.getElementById('cfg-pvp').checked;
    state.config.whitelist = document.getElementById('cfg-whitelist').checked;

    saveState();
    updateRawConfigPreview();
    renderServerSelector();
    renderHeaderAndMetrics();
    addLog('INFO', `[Server] Configuration saved: MOTD="${state.config.motd}", Core=${state.config.core}`);
    showToast('Konfigurace server.properties byla uložena!');
  });

  // Dynamic preview update while typing in config
  const configFieldMap = {
    'cfg-motd': 'motd',
    'cfg-name': 'serverName',
    'cfg-core': 'core',
    'cfg-gamemode': 'gamemode',
    'cfg-difficulty': 'difficulty',
    'cfg-max-players': 'maxPlayers',
    'cfg-port': 'port',
    'cfg-pvp': 'pvp',
    'cfg-whitelist': 'whitelist'
  };

  Object.entries(configFieldMap).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        if (key === 'port') {
          const parsedPort = parseInt(el.value, 10);
          if (isNaN(parsedPort) || findServerByPort(parsedPort, getActiveServer().id)) {
            return;
          }
          state.config.port = parsedPort;
        } else {
          state.config[key] = el.type === 'checkbox' ? el.checked : el.value;
        }
        updateRawConfigPreview();
      });
    }
  });

  // Backup buttons
  document.getElementById('btn-create-backup').addEventListener('click', createBackup);
  document.getElementById('btn-confirm-restore').addEventListener('click', executeRestoreBackup);

  // Terminal Console Form
  const consoleForm = document.getElementById('console-form');
  const consoleInput = document.getElementById('console-input');
  if (consoleForm && consoleInput) {
    consoleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = consoleInput.value;
      consoleInput.value = '';
      sendConsoleCommand(val);
    });
  }

  // Launch Event Modal submit
  document.getElementById('btn-confirm-launch-event').addEventListener('click', () => {
    const name = document.getElementById('event-input-name').value.trim() || 'Komunitní Turnaj';
    const profileId = document.getElementById('event-select-profile').value;
    const durationMins = parseInt(document.getElementById('event-duration').value, 10) || 60;

    const endsAt = Date.now() + (durationMins * 60 * 1000);
    const originalProfileId = state.activeEvent ? state.activeEvent.originalProfileId : state.activeProfileId;

    state.activeEvent = {
      name,
      profileId,
      endsAt,
      durationMins,
      originalProfileId
    };

    activateProfile(profileId, true);
    saveState();
    closeModal('modal-event');
    renderAllViews();
    addLog('SYSTEM', `[BlockHost Event] Spuštěn event "${name}" na dobu ${durationMins} minut. Dočasný profil: ${profileId}`);
    showToast(`Herní event "${name}" byl úspěšně spuštěn!`);
  });

  // Add Schedule Rule Modal submit
  document.getElementById('btn-save-schedule').addEventListener('click', () => {
    const name = document.getElementById('sch-rule-name').value.trim();
    const targetProfileId = document.getElementById('sch-rule-profile').value;
    const time = document.getElementById('sch-rule-time').value;
    const checkedDays = Array.from(document.querySelectorAll('input[name="sch-day"]:checked')).map(cb => cb.value);

    if (!name || checkedDays.length === 0) {
      showToast('Vyplňte prosím název pravidla a vyberte alespoň jeden den.', 'error');
      return;
    }

    state.schedules.push({
      id: `sch-${Date.now()}`,
      name,
      days: checkedDays,
      time,
      targetProfileId,
      enabled: true
    });

    saveState();
    closeModal('modal-add-schedule');
    renderScheduler();
    showToast(`Pravidlo plánovače "${name}" bylo přidáno!`);
  });

  // Add Player Modal submit
  const addActionSelect = document.getElementById('player-add-action');
  const banReasonGroup = document.getElementById('ban-reason-group');
  if (addActionSelect) {
    addActionSelect.addEventListener('change', () => {
      banReasonGroup.style.display = addActionSelect.value === 'ban' ? 'block' : 'none';
    });
  }

  document.getElementById('btn-confirm-add-player').addEventListener('click', () => {
    const nick = document.getElementById('player-add-name').value.trim();
    const action = document.getElementById('player-add-action').value;
    const reason = document.getElementById('player-add-reason').value.trim();

    if (!nick) {
      showToast('Zadejte herní přezdívku hráče.', 'error');
      return;
    }

    if (action === 'whitelist') {
      if (!state.whitelist.find(w => w.name.toLowerCase() === nick.toLowerCase())) {
        state.whitelist.push({
          name: nick,
          addedDate: new Date().toISOString().split('T')[0],
          addedBy: 'Admin'
        });
        addLog('INFO', `[Server] Added ${nick} to whitelist`);
        showToast(`Hráč ${nick} byl přidán na whitelist.`);
      }
    } else if (action === 'ban') {
      banPlayerDirect(nick, reason);
    } else if (action === 'simulate_join') {
      if (state.serverStatus !== 'online') {
        showToast('Server musí být online pro simulaci připojení hráče.', 'error');
        return;
      }
      let existing = state.players.find(p => p.name.toLowerCase() === nick.toLowerCase());
      if (existing) {
        existing.online = true;
      } else {
        state.players.push({
          name: nick,
          ip: `192.168.1.${Math.floor(20 + Math.random() * 80)}`,
          ping: Math.floor(15 + Math.random() * 35),
          op: false,
          joined: new Date().toTimeString().substring(0, 5),
          online: true
        });
      }
      addLog('INFO', `[Server] ${nick}[/192.168.1.55:54321] logged in with entity id ${Math.floor(100 + Math.random() * 900)}`);
      showToast(`Hráč ${nick} se připojil na server.`);
    }

    saveState();
    closeModal('modal-add-player');
    renderPlayers();
  });
}
