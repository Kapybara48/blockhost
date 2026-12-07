/**
 * BlockHost - Server Lifecycle Controls & Telemetry Simulation
 */

function startServer() {
  const targetServer = getActiveServer();
  if (targetServer.serverStatus === 'online' || targetServer.serverStatus === 'restarting') return;

  targetServer.serverStatus = 'restarting';
  saveState();
  renderServerSelector();
  renderHeaderAndMetrics();
  addLog('INFO', '[BlockHost] Starting server process...', targetServer);
  showToast(`Spouštím server "${targetServer.config.serverName}"...`);

  setTimeout(() => {
    targetServer.serverStatus = 'online';
    targetServer.uptimeSeconds = 0;
    addLog('INFO', `[Server] Minecraft server loaded chunks and opened network socket (${targetServer.config.port})`, targetServer);
    addLog('INFO', `[Server] BlockHost profile: ${targetServer.activeProfileId.toUpperCase()}`, targetServer);
    saveState();
    renderAllViews();
    showToast(`Server "${targetServer.config.serverName}" úspěšně běží online!`, 'success');
  }, 2200);
}

function stopServer() {
  const targetServer = getActiveServer();
  if (targetServer.serverStatus === 'offline') return;

  targetServer.serverStatus = 'offline';
  targetServer.metrics.cpu = 0;
  targetServer.metrics.ramUsed = 0;
  targetServer.metrics.tps = 0;
  addLog('WARN', '[Server] Stopping server: saving players, saving worlds', targetServer);
  addLog('INFO', '[Server] Thread shutdown complete.', targetServer);
  saveState();
  renderAllViews();
  showToast(`Server "${targetServer.config.serverName}" byl bezpečně zastaven.`, 'warning');
}

function restartServer() {
  const targetServer = getActiveServer();
  if (targetServer.serverStatus === 'restarting') return;

  targetServer.serverStatus = 'restarting';
  saveState();
  renderServerSelector();
  renderHeaderAndMetrics();
  addLog('WARN', '[Server] Restarting Minecraft server process...', targetServer);
  showToast(`Restartuji server "${targetServer.config.serverName}"...`);

  setTimeout(() => {
    targetServer.serverStatus = 'online';
    targetServer.uptimeSeconds = 0;
    addLog('INFO', '[Server] Minecraft server restarted and ready.', targetServer);
    saveState();
    renderAllViews();
    showToast(`Server "${targetServer.config.serverName}" byl úspěšně restartován!`, 'success');
  }, 2800);
}

const CZECH_DAYS = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
const lastScheduleRun = {};

function checkScheduledRules() {
  const now = new Date();
  const dayLabel = CZECH_DAYS[now.getDay()];
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const minuteKey = `${now.toDateString()}-${timeStr}`;

  appState.servers.forEach(srv => {
    if (srv.activeEvent || !Array.isArray(srv.schedules)) return;

    srv.schedules.forEach(rule => {
      if (!rule.enabled) return;
      if (rule.time !== timeStr || !rule.days.includes(dayLabel)) return;

      const runId = `${srv.id}:${rule.id}`;
      if (lastScheduleRun[runId] === minuteKey) return;
      lastScheduleRun[runId] = minuteKey;

      const targetProfile = appState.profiles.find(p => p.id === rule.targetProfileId);
      if (!targetProfile || srv.activeProfileId === targetProfile.id) return;

      srv.activeProfileId = targetProfile.id;
      addLog('SYSTEM', `[BlockHost Scheduler] Pravidlo "${rule.name}" přepnulo profil na ${targetProfile.name}.`, srv);
      saveState();

      if (srv.id === appState.activeServerId) {
        renderAllViews();
      }
      showToast(`Plánovač (${srv.config.serverName}): profil přepnut na ${targetProfile.name}.`);
    });
  });
}

function startSimulationTicker() {
  setInterval(() => {
    if (state.activeEvent) {
      checkActiveEvent();
    }

    checkScheduledRules();

    appState.servers.forEach(srv => {
      if (srv.serverStatus !== 'online') return;

      srv.uptimeSeconds += 1;

      const currentProfile = appState.profiles.find(p => p.id === srv.activeProfileId) || appState.profiles[1];
      const onlineCount = srv.players.filter(p => p.online).length;

      // Realistic CPU calculation
      const baseCpu = 15 + (onlineCount * 3.5);
      const jitter = (Math.random() * 8) - 4;
      srv.metrics.cpu = Math.max(5, Math.min(99, Math.round(baseCpu + jitter)));

      // Realistic RAM calculation
      const baseRam = 1.8 + (onlineCount * 0.35);
      const ramJitter = (Math.random() * 0.2) - 0.1;
      srv.metrics.ramUsed = Math.min(currentProfile.ram * 0.95, Math.max(1.0, baseRam + ramJitter));

      // TPS calculation
      if (srv.metrics.cpu > 90) {
        srv.metrics.tps = Math.max(16.5, 20.0 - (Math.random() * 2));
      } else {
        srv.metrics.tps = Math.min(20.0, 19.85 + (Math.random() * 0.15));
      }
    });

    if (state.serverStatus === 'online') {
      renderHeaderAndMetrics();
    }
  }, 1000);
}
