/**
 * BlockHost - Dashboard & Header Metrics Controller
 * Markup lives in views/dashboard.html and components/header.html.
 */

function renderHeaderAndMetrics() {
  // Always update credit balance pill & badge
  if (typeof renderCreditIndicators === 'function') {
    renderCreditIndicators();
  }

  const activeServer = getActiveServer();
  const statusPill = document.getElementById('server-status-pill');
  const statusText = document.getElementById('server-status-text');
  const btnStart = document.getElementById('btn-start');
  const btnStop = document.getElementById('btn-stop');
  const btnRestart = document.getElementById('btn-restart');

  if (!activeServer) {
    if (statusPill && statusText) {
      statusPill.className = 'status-indicator offline';
      statusText.textContent = 'BEZ SERVERU';
    }
    if (btnStart && btnStop && btnRestart) {
      btnStart.disabled = true;
      btnStop.disabled = true;
      btnRestart.disabled = true;
    }
    document.getElementById('header-version').textContent = '—';
    document.getElementById('header-profile').textContent = '—';
    document.getElementById('header-uptime').textContent = '00:00:00';
    document.getElementById('sidebar-server-name').textContent = 'Žádný server';
    document.getElementById('sidebar-server-avatar').textContent = '+';
    document.getElementById('sidebar-server-ip').textContent = 'Klikněte pro vytvoření';
    document.getElementById('sidebar-server-dot').className = 'server-mini-dot offline';
    document.getElementById('nav-active-profile-badge').textContent = '—';
    document.getElementById('nav-players-count').textContent = '0';
    return;
  }

  const currentProfile = state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[1];

  // Server status badge
  if (statusPill && statusText) {
    statusPill.className = `status-indicator ${state.serverStatus}`;
    statusText.textContent = state.serverStatus.toUpperCase();
  }

  // Power control buttons
  if (btnStart && btnStop && btnRestart) {
    btnStart.disabled = state.serverStatus !== 'offline';
    btnStop.disabled = state.serverStatus !== 'online';
    btnRestart.disabled = state.serverStatus !== 'online';
  }

  // Header & sidebar metadata
  document.getElementById('header-version').textContent = state.config.core;
  document.getElementById('header-profile').textContent = `${currentProfile.name} (${currentProfile.ram} GB)`;
  document.getElementById('header-uptime').textContent = formatSeconds(state.uptimeSeconds);
  document.getElementById('sidebar-server-name').textContent = state.config.serverName;

  const avatarEl = document.getElementById('sidebar-server-avatar');
  if (avatarEl) {
    const initials = (state.config.serverName || 'MC').trim().substring(0, 2).toUpperCase();
    avatarEl.textContent = initials || 'MC';
  }

  const ipEl = document.getElementById('sidebar-server-ip');
  if (ipEl) ipEl.textContent = `mc.blockhost.cz:${state.config.port}`;

  const dotEl = document.getElementById('sidebar-server-dot');
  if (dotEl) dotEl.className = `server-mini-dot ${state.serverStatus}`;

  // Navigation badges
  document.getElementById('nav-active-profile-badge').textContent = currentProfile.name.split(' ')[0];
  const onlinePlayersCount = state.serverStatus === 'online' ? state.players.filter(p => p.online).length : 0;
  document.getElementById('nav-players-count').textContent = onlinePlayersCount;

  // Credit balance pill & badge
  if (typeof renderCreditIndicators === 'function') {
    renderCreditIndicators();
  }

  // Metric cards
  const cpuVal = state.serverStatus === 'online' ? state.metrics.cpu : 0;
  const ramVal = state.serverStatus === 'online' ? state.metrics.ramUsed.toFixed(1) : '0.0';
  const tpsVal = state.serverStatus === 'online' ? state.metrics.tps.toFixed(1) : '0.0';
  const ramPercent = Math.min(100, Math.round((parseFloat(ramVal) / currentProfile.ram) * 100));

  document.getElementById('stat-cpu').textContent = `${cpuVal}%`;
  document.getElementById('bar-cpu').style.width = `${cpuVal}%`;
  document.getElementById('stat-vcpu-count').textContent = `${currentProfile.vcpu} vCPU dedikováno`;

  document.getElementById('stat-ram').textContent = `${ramVal} / ${currentProfile.ram} GB`;
  document.getElementById('bar-ram').style.width = `${ramPercent}%`;
  document.getElementById('stat-ram-percent').textContent = `${ramPercent}% využito`;
  document.getElementById('stat-ram-profile').textContent = `Profil: ${currentProfile.name}`;

  document.getElementById('stat-players').textContent = `${onlinePlayersCount} / ${state.config.maxPlayers}`;
  const playerPercent = Math.round((onlinePlayersCount / state.config.maxPlayers) * 100);
  document.getElementById('bar-players').style.width = `${playerPercent}%`;
  document.getElementById('stat-players-detail').textContent = `${onlinePlayersCount} online`;

  const wlStatus = document.getElementById('stat-whitelist-status');
  if (wlStatus) {
    wlStatus.textContent = `Whitelist: ${state.config.whitelist ? 'Aktivní' : 'Vypnutý'}`;
  }

  document.getElementById('stat-tps').textContent = tpsVal;
  const tpsPercent = Math.min(100, (parseFloat(tpsVal) / 20.0) * 100);
  document.getElementById('bar-tps').style.width = `${tpsPercent}%`;

  const tpsStatus = document.getElementById('stat-tps-status');
  if (tpsStatus) {
    if (state.serverStatus === 'offline') {
      tpsStatus.textContent = 'Offline';
      tpsStatus.style.color = 'var(--accent-red)';
    } else if (state.serverStatus === 'restarting') {
      tpsStatus.textContent = 'Restartuje se';
      tpsStatus.style.color = 'var(--accent-amber)';
    } else if (parseFloat(tpsVal) < 18.5) {
      tpsStatus.textContent = 'Zatížený';
      tpsStatus.style.color = 'var(--accent-amber)';
    } else {
      tpsStatus.textContent = 'Stabilní';
      tpsStatus.style.color = 'var(--accent-green)';
    }
  }

  // Console RCON status indicator
  const consoleIndicator = document.getElementById('console-status-indicator');
  if (consoleIndicator) {
    if (state.serverStatus === 'online') {
      consoleIndicator.innerHTML = '<span class="inline-dot"></span> Připojeno (RCON)';
      consoleIndicator.style.color = 'var(--accent-green)';
    } else if (state.serverStatus === 'restarting') {
      consoleIndicator.innerHTML = '<span class="inline-dot"></span> Připojování...';
      consoleIndicator.style.color = 'var(--accent-amber)';
    } else {
      consoleIndicator.innerHTML = '<span class="inline-dot"></span> Odpojeno (Offline)';
      consoleIndicator.style.color = 'var(--accent-red)';
    }
  }

  // Active profile & credit card on Dashboard
  document.getElementById('dash-profile-name').textContent = currentProfile.name;
  document.getElementById('dash-profile-desc').textContent = currentProfile.description;
  document.getElementById('dash-hourly-rate').textContent = `${formatPrice(currentProfile.price)} kr / hod`;

  const balance = Math.max(0, Number(appState.credits) || 0);
  const creditBalEl = document.getElementById('dash-credit-balance');
  if (creditBalEl) creditBalEl.textContent = `${formatPrice(balance)} kr`;

  const estHours = currentProfile.price > 0 ? Math.floor(balance / currentProfile.price) : 0;
  document.getElementById('dash-monthly-cost').textContent = `~${estHours} hodin`;
}
