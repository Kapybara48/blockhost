/**
 * BlockHost - Dashboard View
 */
const DashboardView = {
  template() {
    return `
      <section class="view-section active" id="view-dashboard">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
              Přehled serveru
            </h2>
            <div class="section-subtitle">Real-time telemetrie a rychlé ovládání herního serveru</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-quick-refresh">Obnovit data</button>
        </div>

        <!-- 4 Key Stat Metric Cards -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-card-title">Vytížení CPU</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>
              </div>
            </div>
            <div class="stat-value" id="stat-cpu">24%</div>
            <div class="progress-track">
              <div class="progress-bar" id="bar-cpu" style="width: 24%;"></div>
            </div>
            <div class="stat-footer">
              <span id="stat-vcpu-count">2 vCPU dedikováno</span>
              <span>Max: 100%</span>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-card-title">Operační paměť (RAM)</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 19v-3M10 19v-3M14 19v-3M18 19v-3M6 8V5M10 8V5M14 8V5M18 8V5M3 8h18v8H3z"></path></svg>
              </div>
            </div>
            <div class="stat-value" id="stat-ram">3.2 / 6 GB</div>
            <div class="progress-track">
              <div class="progress-bar" id="bar-ram" style="width: 53%;"></div>
            </div>
            <div class="stat-footer">
              <span id="stat-ram-percent">53% využito</span>
              <span id="stat-ram-profile">Profil: Standard</span>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-card-title">Online Hráči</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
              </div>
            </div>
            <div class="stat-value" id="stat-players">4 / 40</div>
            <div class="progress-track">
              <div class="progress-bar" id="bar-players" style="width: 10%;"></div>
            </div>
            <div class="stat-footer">
              <span id="stat-whitelist-status">Whitelist: Aktivní</span>
              <span id="stat-players-detail">4 aktivní</span>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-card-header">
              <span class="stat-card-title">Kvalita běhu (TPS)</span>
              <div class="stat-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
              </div>
            </div>
            <div class="stat-value" id="stat-tps">20.0</div>
            <div class="progress-track">
              <div class="progress-bar" id="bar-tps" style="width: 100%;"></div>
            </div>
            <div class="stat-footer">
              <span>Cíl: 20.0 TPS</span>
              <span id="stat-tps-status" style="color: var(--accent-green);">Stabilní</span>
            </div>
          </div>
        </div>

        <!-- 2 Column Layout: Quick Console & Active Profile Overview -->
        <div class="two-col-grid">
          <div class="card">
            <div class="card-title">
              <span>Rychlý náhled konzole</span>
              <button class="btn btn-secondary btn-sm" onclick="switchView('console')">Přejít do plné konzole</button>
            </div>
            <div class="terminal-logs" id="dashboard-mini-logs" style="height: 220px; font-size: 0.78rem;"></div>
          </div>

          <div class="card">
            <div class="card-title">
              <span>Aktivní profil & Náklady</span>
              <button class="btn btn-secondary btn-sm" onclick="switchView('profiles')">Změnit profil</button>
            </div>
            <div style="margin-bottom: 16px;">
              <h3 id="dash-profile-name" style="font-size: 1.3rem; margin-bottom: 4px;">Standard Community</h3>
              <p id="dash-profile-desc" style="color: var(--text-secondary); font-size: 0.85rem;">Optimální profil pro běžné hraní s kamarády a pluginy.</p>
            </div>
            <div style="background: var(--bg-input); padding: 12px; border-radius: 8px; margin-bottom: 16px; border: 1px solid var(--border-color);">
              <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.85rem;">
                <span style="color: var(--text-secondary);">Aktuální sazba:</span>
                <strong id="dash-hourly-rate" style="color: var(--accent-green);">0,65 Kč / hodina</strong>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
                <span style="color: var(--text-secondary);">Odhad měsíčního provozu:</span>
                <strong id="dash-monthly-cost">~328 Kč / měsíc</strong>
              </div>
            </div>
            <button class="btn btn-secondary" style="width: 100%; justify-content: center;" onclick="openModal('modal-event')">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              Spustit dočasný event (Boost)
            </button>
          </div>
        </div>
      </section>
    `;
  }
};

function renderHeaderAndMetrics() {
  const currentProfile = state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[1];

  // Status pill
  const statusPill = document.getElementById('server-status-pill');
  const statusText = document.getElementById('server-status-text');
  statusPill.className = `status-indicator ${state.serverStatus}`;
  statusText.textContent = state.serverStatus.toUpperCase();

  // Control buttons state
  const btnStart = document.getElementById('btn-start');
  const btnStop = document.getElementById('btn-stop');
  const btnRestart = document.getElementById('btn-restart');

  if (state.serverStatus === 'online') {
    btnStart.disabled = true;
    btnStop.disabled = false;
    btnRestart.disabled = false;
  } else if (state.serverStatus === 'offline') {
    btnStart.disabled = false;
    btnStop.disabled = true;
    btnRestart.disabled = true;
  } else {
    btnStart.disabled = true;
    btnStop.disabled = true;
    btnRestart.disabled = true;
  }

  // Header meta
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
  if (ipEl) {
    ipEl.textContent = `mc.blockhost.cz:${state.config.port}`;
  }
  const dotEl = document.getElementById('sidebar-server-dot');
  if (dotEl) {
    dotEl.className = `server-mini-dot ${state.serverStatus}`;
  }

  // Nav badges
  document.getElementById('nav-active-profile-badge').textContent = currentProfile.name.split(' ')[0];
  const onlinePlayersCount = state.serverStatus === 'online' ? state.players.filter(p => p.online).length : 0;
  document.getElementById('nav-players-count').textContent = onlinePlayersCount;

  // Dashboard Metrics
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

  // Dashboard Active Profile Card
  document.getElementById('dash-profile-name').textContent = currentProfile.name;
  document.getElementById('dash-profile-desc').textContent = currentProfile.description;
  document.getElementById('dash-hourly-rate').textContent = `${formatPrice(currentProfile.price)} Kč / hodina`;
  const estimatedMonth = Math.round(currentProfile.price * 24 * 30 * 0.7);
  document.getElementById('dash-monthly-cost').textContent = `~${estimatedMonth} Kč / měsíc (s plánovačem)`;
}
