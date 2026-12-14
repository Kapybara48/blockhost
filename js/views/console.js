/**
 * BlockHost - Interactive Web Console (RCON) Controller
 * Markup lives in views/console.html.
 */

function renderConsoleLogs() {
  const container = document.getElementById('terminal-logs-container');
  const miniContainer = document.getElementById('dashboard-mini-logs');
  if (!container || !getActiveServer()) return;

  const html = state.logs.map(log => {
    let cls = 'log-info';
    if (log.level === 'WARN') cls = 'log-warn';
    if (log.level === 'ERROR') cls = 'log-error';
    if (log.level === 'CHAT') cls = 'log-chat';
    if (log.level === 'SYSTEM') cls = 'log-system';
    return `<div class="${cls}">[${log.time}] [${log.level}]: ${escapeHtml(log.text)}</div>`;
  }).join('');

  container.innerHTML = html;
  if (miniContainer) {
    miniContainer.innerHTML = html;
    miniContainer.scrollTop = miniContainer.scrollHeight;
  }
}

function scrollConsoleToBottom() {
  const container = document.getElementById('terminal-logs-container');
  if (container) container.scrollTop = container.scrollHeight;
}

function addLog(level, text, targetServer = getActiveServer()) {
  if (!targetServer) return;
  const time = new Date().toTimeString().split(' ')[0];
  targetServer.logs.push({ time, level, text });
  if (targetServer.logs.length > 200) {
    targetServer.logs.shift();
  }
  if (targetServer.id === appState.activeServerId) {
    renderConsoleLogs();
    scrollConsoleToBottom();
  }
}

function clearConsole() {
  state.logs = [];
  renderConsoleLogs();
  showToast('Konzole byla vymazána.');
}

function sendConsoleCommand(cmdString) {
  if (!cmdString || !cmdString.trim()) return;
  const trimmed = cmdString.trim();
  addLog('INFO', `> ${trimmed}`);

  const parts = trimmed.split(' ');
  const cmd = parts[0].toLowerCase().replace(/^\//, '');
  const args = parts.slice(1);

  if (state.serverStatus !== 'online' && !['start', 'help', 'clear'].includes(cmd)) {
    addLog('ERROR', '[RCON] Příkaz nelze vykonat: Server je offline.');
    return;
  }

  switch (cmd) {
    case 'help':
      addLog('SYSTEM', 'Dostupné příkazy:');
      addLog('SYSTEM', '  help                 - Zobrazí nápovědu');
      addLog('SYSTEM', '  list                 - Seznam připojených hráčů');
      addLog('SYSTEM', '  tps                  - Zobrazí aktuální TPS');
      addLog('SYSTEM', '  say <zpráva>         - Odešle hlášení do chatu');
      addLog('SYSTEM', '  op / deop <hráč>     - Správa OP oprávnění');
      addLog('SYSTEM', '  kick / ban / unban   - Moderace hráčů');
      addLog('SYSTEM', '  profile <eco|standard|pro|ultra> - Přepne profil');
      addLog('SYSTEM', '  backup               - Spustí zálohování');
      addLog('SYSTEM', '  start / stop / restart - Řízení serveru');
      addLog('SYSTEM', '  clear                - Vymaže konzoli');
      break;

    case 'list': {
      const active = state.players.filter(p => p.online);
      addLog('INFO', `Online hráči (${active.length}/${state.config.maxPlayers}): ${active.map(p => p.name).join(', ') || 'Žádní'}`);
      break;
    }

    case 'tps':
      addLog('INFO', `TPS z posledních 1m, 5m, 15m: ${state.metrics.tps.toFixed(2)}, 20.00, 20.00`);
      break;

    case 'say':
      if (!args.length) addLog('ERROR', 'Použití: say <zpráva>');
      else addLog('CHAT', `[Server] ${args.join(' ')}`);
      break;

    case 'op':
      if (!args[0]) addLog('ERROR', 'Použití: op <hráč>');
      else togglePlayerOp(args[0]);
      break;

    case 'deop': {
      if (!args[0]) {
        addLog('ERROR', 'Použití: deop <hráč>');
        break;
      }
      const p = state.players.find(x => x.name.toLowerCase() === args[0].toLowerCase());
      if (p) {
        p.op = false;
        saveState();
        renderPlayers();
        addLog('INFO', `[Server] De-opped player ${p.name}`);
      } else {
        addLog('WARN', `Hráč ${args[0]} nebyl nalezen.`);
      }
      break;
    }

    case 'kick':
      if (!args[0]) addLog('ERROR', 'Použití: kick <hráč>');
      else kickPlayer(args[0]);
      break;

    case 'ban':
      if (!args[0]) addLog('ERROR', 'Použití: ban <hráč>');
      else banPlayerDirect(args[0]);
      break;

    case 'unban':
      if (!args[0]) addLog('ERROR', 'Použití: unban <hráč>');
      else unbanPlayer(args[0]);
      break;

    case 'profile':
      if (!args[0]) addLog('ERROR', 'Použití: profile <eco|standard|pro|ultra>');
      else activateProfile(args[0].toLowerCase());
      break;

    case 'backup': createBackup(); break;
    case 'clear': clearConsole(); break;
    case 'start': startServer(); break;
    case 'stop': stopServer(); break;
    case 'restart': restartServer(); break;

    default:
      addLog('WARN', `Neznámý příkaz "${cmd}". Pro seznam příkazů napište "help".`);
  }
}
