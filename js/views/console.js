/**
 * BlockHost - Interactive Web Console (RCON) View
 */
const ConsoleView = {
  template() {
    return `
      <section class="view-section" id="view-console">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
              Interaktivní webová konzole (RCON)
            </h2>
            <div class="section-subtitle">Přímé řízení herního procesu a diagnostika v reálném čase</div>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="btn btn-secondary btn-sm" onclick="sendConsoleCommand('help')">help</button>
            <button class="btn btn-secondary btn-sm" onclick="sendConsoleCommand('tps')">tps</button>
            <button class="btn btn-secondary btn-sm" onclick="sendConsoleCommand('list')">list</button>
            <button class="btn btn-secondary btn-sm" onclick="clearConsole()">Vymazat konzoli</button>
          </div>
        </div>

        <div class="terminal-window">
          <div class="terminal-header">
            <div class="terminal-controls">
              <span class="terminal-dot" style="background-color: var(--accent-red);"></span>
              <span class="terminal-dot" style="background-color: var(--accent-amber);"></span>
              <span class="terminal-dot" style="background-color: var(--accent-primary-bright);"></span>
            </div>
            <span>blockhost-server-console (UTF-8)</span>
            <span id="console-status-indicator" class="title-with-icon" style="color: var(--accent-green);"><span class="inline-dot"></span> Připojeno (RCON)</span>
          </div>
          <div class="terminal-logs" id="terminal-logs-container">
            <!-- Simulated logs stream here -->
          </div>
          <form class="terminal-input-bar" id="console-form">
            <span class="terminal-prompt">&gt;</span>
            <input type="text" class="terminal-input" id="console-input" placeholder="Zadejte příkaz (např. 'say Ahoj', 'help', 'tps', 'op Dan', 'backup')..." autocomplete="off">
            <button type="submit" class="btn btn-primary btn-sm">Odeslat</button>
          </form>
        </div>
      </section>
    `;
  }
};

function renderConsoleLogs() {
  const container = document.getElementById('terminal-logs-container');
  const miniContainer = document.getElementById('dashboard-mini-logs');
  if (!container) return;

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
  const now = new Date();
  const time = now.toTimeString().split(' ')[0];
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
  cmdString = cmdString.trim();

  addLog('INFO', `> ${cmdString}`);

  const parts = cmdString.split(' ');
  const cmd = parts[0].toLowerCase().replace(/^\//, '');
  const args = parts.slice(1);

  if (state.serverStatus !== 'online' && !['start', 'help'].includes(cmd)) {
    addLog('ERROR', '[RCON] Příkaz nelze vykonat: Server je offline.');
    return;
  }

  switch (cmd) {
    case 'help':
      addLog('SYSTEM', 'Dostupné příkazy:');
      addLog('SYSTEM', '  help                 - Zobrazí nápovědu');
      addLog('SYSTEM', '  list                 - Seznam připojených hráčů');
      addLog('SYSTEM', '  tps                  - Zobrazí aktuální TPS');
      addLog('SYSTEM', '  say <zpráva>         - Odešle hlášení do chatu všem hráčům');
      addLog('SYSTEM', '  op <hráč>            - Přidělí hráči administrátorská práva');
      addLog('SYSTEM', '  deop <hráč>          - Odebere hráči OP práva');
      addLog('SYSTEM', '  kick <hráč>          - Vyhodí hráče ze serveru');
      addLog('SYSTEM', '  ban <hráč>           - Zabanuje hráče');
      addLog('SYSTEM', '  unban <hráč>         - Odbanuje hráče');
      addLog('SYSTEM', '  profile <eco|standard|pro|ultra> - Okamžitě přepne výkonový profil');
      addLog('SYSTEM', '  backup               - Spustí okamžité zálohování');
      addLog('SYSTEM', '  start / stop / restart - Řízení stavu serveru');
      addLog('SYSTEM', '  clear                - Vymaže okno konzole');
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
      if (args.length === 0) {
        addLog('ERROR', 'Použití: say <zpráva>');
      } else {
        const msg = args.join(' ');
        addLog('CHAT', `[Server] ${msg}`);
      }
      break;

    case 'op': {
      const nick = args[0];
      if (!nick) {
        addLog('ERROR', 'Použití: op <hráč>');
      } else {
        togglePlayerOp(nick);
      }
      break;
    }

    case 'deop': {
      const nick = args[0];
      if (!nick) {
        addLog('ERROR', 'Použití: deop <hráč>');
      } else {
        const p = state.players.find(x => x.name.toLowerCase() === nick.toLowerCase());
        if (p) {
          p.op = false;
          saveState();
          renderPlayers();
          addLog('INFO', `[Server] De-opped player ${p.name}`);
        } else {
          addLog('WARN', `Hráč ${nick} nebyl nalezen.`);
        }
      }
      break;
    }

    case 'kick': {
      const nick = args[0];
      if (!nick) {
        addLog('ERROR', 'Použití: kick <hráč>');
      } else {
        kickPlayer(nick);
      }
      break;
    }

    case 'ban': {
      const nick = args[0];
      if (!nick) {
        addLog('ERROR', 'Použití: ban <hráč>');
      } else {
        banPlayerDirect(nick);
      }
      break;
    }

    case 'unban': {
      const nick = args[0];
      if (!nick) {
        addLog('ERROR', 'Použití: unban <hráč>');
      } else {
        unbanPlayer(nick);
      }
      break;
    }

    case 'profile': {
      const pId = args[0]?.toLowerCase();
      if (!pId) {
        addLog('ERROR', 'Použití: profile <eco|standard|pro|ultra>');
      } else {
        activateProfile(pId);
      }
      break;
    }

    case 'backup':
      createBackup();
      break;

    case 'clear':
      clearConsole();
      break;

    case 'start':
      startServer();
      break;

    case 'stop':
      stopServer();
      break;

    case 'restart':
      restartServer();
      break;

    default:
      addLog('WARN', `Neznámý příkaz "${cmd}". Pro seznam příkazů napište "help".`);
  }
}
