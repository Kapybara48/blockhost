/**
 * BlockHost - Server Lifecycle Controls, Scheduler & Live Telemetry Ticker
 */

const CZECH_DAYS = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
const lastScheduleRun = {};
let ticksSinceSave = 0;

function startServer() {
  const targetServer = getActiveServer();
  if (!targetServer || targetServer.serverStatus === 'online' || targetServer.serverStatus === 'restarting') return;

  if (appState.credits <= 0) {
    showToast('Nedostatek kreditů! Dobijte si kredity v sekci Kredity & Peněženka.', 'error');
    return;
  }

  targetServer.serverStatus = 'restarting';
  saveState();
  renderServerSelector();
  renderHeaderAndMetrics();
  addLog('INFO', '[BlockHost] Starting server process...', targetServer);
  showToast(`Spouštím server "${targetServer.config.serverName}"...`);

  setTimeout(() => {
    targetServer.serverStatus = 'online';
    targetServer.uptimeSeconds = 0;
    addLog('INFO', `[Server] Minecraft server loaded chunks and opened port ${targetServer.config.port}`, targetServer);
    addLog('INFO', `[Server] BlockHost profile: ${targetServer.activeProfileId.toUpperCase()}`, targetServer);
    saveState();
    renderAllViews();
    showToast(`Server "${targetServer.config.serverName}" úspěšně běží online!`, 'success');
  }, 2200);
}

function stopServer() {
  const targetServer = getActiveServer();
  if (!targetServer || targetServer.serverStatus === 'offline') return;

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
  if (!targetServer || targetServer.serverStatus === 'restarting') return;

  if (appState.credits <= 0) {
    showToast('Nedostatek kreditů pro restart serveru.', 'error');
    return;
  }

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

function checkScheduledRules() {
  const now = new Date();
  const dayLabel = CZECH_DAYS[now.getDay()];
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const minuteKey = `${now.toDateString()}-${timeStr}`;

  appState.servers.forEach(srv => {
    if (srv.activeEvent || !Array.isArray(srv.schedules)) return;

    srv.schedules.forEach(rule => {
      if (!rule.enabled || !rule.days.includes(dayLabel)) return;

      // Start time trigger
      if (rule.time === timeStr) {
        const runId = `${srv.id}:${rule.id}:start`;
        if (lastScheduleRun[runId] === minuteKey) return;
        lastScheduleRun[runId] = minuteKey;

        const targetProfile = appState.profiles.find(p => p.id === rule.targetProfileId);
        if (!targetProfile || srv.activeProfileId === targetProfile.id) return;

        rule.previousProfileId = srv.activeProfileId;
        srv.activeProfileId = targetProfile.id;
        addLog('SYSTEM', `[BlockHost Scheduler] Pravidlo "${rule.name}" přepnulo profil na ${targetProfile.name}.`, srv);
        saveState();

        if (srv.id === appState.activeServerId) renderAllViews();
        showToast(`Plánovač (${srv.config.serverName}): profil přepnut na ${targetProfile.name}.`);
      }

      // Optional stop time trigger (reverts to previous profile)
      if (rule.endTime && rule.endTime === timeStr) {
        const endRunId = `${srv.id}:${rule.id}:end`;
        if (lastScheduleRun[endRunId] === minuteKey) return;
        lastScheduleRun[endRunId] = minuteKey;

        const revertId = rule.previousProfileId || 'standard';
        const revertProfile = appState.profiles.find(p => p.id === revertId);
        if (!revertProfile || srv.activeProfileId === revertProfile.id) return;

        srv.activeProfileId = revertProfile.id;
        delete rule.previousProfileId;
        addLog('SYSTEM', `[BlockHost Scheduler] Pravidlo "${rule.name}" skončilo – profil vrácen na ${revertProfile.name}.`, srv);
        saveState();

        if (srv.id === appState.activeServerId) renderAllViews();
        showToast(`Plánovač (${srv.config.serverName}): pravidlo "${rule.name}" skončilo, vráceno na ${revertProfile.name}.`);
      }
    });
  });
}

function startSimulationTicker() {
  setInterval(() => {
    if (state.activeEvent) {
      checkActiveEvent();
    }

    checkScheduledRules();

    let totalPerSecondCost = 0;

    appState.servers.forEach(srv => {
      if (srv.serverStatus !== 'online') return;

      srv.uptimeSeconds += 1;

      const profile = appState.profiles.find(p => p.id === srv.activeProfileId) || appState.profiles[1];
      const onlineCount = srv.players.filter(p => p.online).length;

      // Deduct credits proportionally per second
      totalPerSecondCost += (Number(profile.price) || 0) / 3600;

      // Simulate realistic CPU, RAM, and TPS fluctuations
      const baseCpu = 15 + (onlineCount * 3.5);
      srv.metrics.cpu = Math.max(5, Math.min(99, Math.round(baseCpu + (Math.random() * 8 - 4))));

      const baseRam = 1.8 + (onlineCount * 0.35);
      srv.metrics.ramUsed = Math.min(profile.ram * 0.95, Math.max(1.0, baseRam + (Math.random() * 0.2 - 0.1)));

      srv.metrics.tps = srv.metrics.cpu > 90
        ? Math.max(16.5, 20.0 - Math.random() * 2)
        : Math.min(20.0, 19.85 + Math.random() * 0.15);
    });

    if (totalPerSecondCost > 0) {
      appState.credits = Math.max(0, Number((appState.credits - totalPerSecondCost).toFixed(5)));
      if (appState.credits <= 0) {
        stopAllServersForNoCredits();
        saveState();
        renderAllViews();
        return;
      }
    }

    ticksSinceSave += 1;
    if (ticksSinceSave >= 10) {
      ticksSinceSave = 0;
      saveState();
    }

    if (state.serverStatus === 'online') {
      renderHeaderAndMetrics();
    }
  }, 1000);
}
