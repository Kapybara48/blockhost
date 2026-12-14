/**
 * BlockHost - Server Configuration Controller
 * Markup lives in views/config.html.
 */

function renderConfigForm() {
  if (!getActiveServer()) return;
  const cfg = state.config;
  document.getElementById('cfg-motd').value = cfg.motd;
  document.getElementById('cfg-name').value = cfg.serverName;
  document.getElementById('cfg-core').value = cfg.core;
  document.getElementById('cfg-gamemode').value = cfg.gamemode;
  document.getElementById('cfg-difficulty').value = cfg.difficulty;
  document.getElementById('cfg-max-players').value = cfg.maxPlayers;
  document.getElementById('cfg-port').value = cfg.port;
  document.getElementById('cfg-pvp').checked = cfg.pvp;
  document.getElementById('cfg-whitelist').checked = cfg.whitelist;
}

function updateRawConfigPreview() {
  if (!getActiveServer()) return;
  const cfg = state.config;
  const rawText = `# Minecraft server properties - BlockHost Cloud
# ${new Date().toISOString()}
motd=${cfg.motd}
server-name=${cfg.serverName}
server-port=${cfg.port}
gamemode=${cfg.gamemode}
difficulty=${cfg.difficulty}
max-players=${cfg.maxPlayers}
pvp=${cfg.pvp}
white-list=${cfg.whitelist}
view-distance=10
simulation-distance=8
enable-rcon=true
rcon.port=25575
rcon.password=********
online-mode=true
allow-nether=true
enable-command-block=true
`;
  const preview = document.getElementById('raw-config-preview');
  if (preview) preview.textContent = rawText;
}
