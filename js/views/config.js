/**
 * BlockHost - Server Configuration View
 */
const ConfigView = {
  template() {
    return `
      <section class="view-section" id="view-config">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
              Konfigurace serveru (server.properties)
            </h2>
            <div class="section-subtitle">Nastavení herních parametrů, verze a serverových jader</div>
          </div>
          <button class="btn btn-primary" id="btn-save-config">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
            Uložit nastavení
          </button>
        </div>

        <div class="two-col-grid">
          <div class="card">
            <div class="card-title">Základní herní parametry</div>
            <form id="form-config">
              <div class="form-group">
                <label class="form-label" for="cfg-motd">Popis serveru (MOTD)</label>
                <input type="text" class="form-control" id="cfg-motd" value="Vítejte na BlockHost Minecraft Serveru!">
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="cfg-name">Název serveru v panelu</label>
                  <input type="text" class="form-control" id="cfg-name" value="BlockHost SMP">
                </div>
                <div class="form-group">
                  <label class="form-label" for="cfg-core">Serverové jádro & Verze</label>
                  <select class="form-control" id="cfg-core">
                    <option value="Paper 1.20.4" selected>Paper 1.20.4 (Doporučeno)</option>
                    <option value="Purpur 1.20.4">Purpur 1.20.4 (Vysoký výkon)</option>
                    <option value="Fabric 1.20.4">Fabric 1.20.4 (Módy)</option>
                    <option value="Spigot 1.20.4">Spigot 1.20.4</option>
                    <option value="Vanilla 1.20.4">Vanilla 1.20.4</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="cfg-gamemode">Výchozí herní mód</label>
                  <select class="form-control" id="cfg-gamemode">
                    <option value="survival" selected>Survival (Přežití)</option>
                    <option value="creative">Creative (Tvořivý)</option>
                    <option value="adventure">Adventure (Dobrodružný)</option>
                    <option value="spectator">Spectator (Divák)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="cfg-difficulty">Obtížnost</label>
                  <select class="form-control" id="cfg-difficulty">
                    <option value="peaceful">Peaceful (Mírumilovná)</option>
                    <option value="easy">Easy (Snadná)</option>
                    <option value="normal" selected>Normal (Normální)</option>
                    <option value="hard">Hard (Těžká)</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="cfg-max-players">Maximální počet hráčů</label>
                  <div class="number-stepper">
                    <button type="button" class="stepper-btn" data-step="-1" aria-label="Snížit počet hráčů">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                    <input type="number" class="form-control" id="cfg-max-players" value="40" min="1" max="500">
                    <button type="button" class="stepper-btn" data-step="1" aria-label="Zvýšit počet hráčů">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="cfg-port">Port serveru</label>
                  <div class="number-stepper">
                    <button type="button" class="stepper-btn" data-step="-1" aria-label="Snížit port">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                    <input type="number" class="form-control" id="cfg-port" value="25565" min="1024" max="65535">
                    <button type="button" class="stepper-btn" data-step="1" aria-label="Zvýšit port">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                  </div>
                </div>
              </div>

              <div class="form-row" style="margin-top: 10px;">
                <label class="switch-label">
                  <span>Povolit PvP (souboje hráčů)</span>
                  <input type="checkbox" id="cfg-pvp" checked>
                </label>
                <label class="switch-label">
                  <span>Vyžadovat Whitelist</span>
                  <input type="checkbox" id="cfg-whitelist" checked>
                </label>
              </div>
            </form>
          </div>

          <!-- Raw Configuration Preview -->
          <div class="card">
            <div class="card-title">
              <span>Náhled server.properties</span>
              <span style="font-size: 0.75rem; color: var(--text-muted);">Generováno z formuláře</span>
            </div>
            <pre id="raw-config-preview" style="background: var(--bg-input); padding: 14px; border-radius: 8px; font-family: monospace; font-size: 0.78rem; height: 350px; overflow-y: auto; color: #d4d4d8; border: 1px solid var(--border-color);"></pre>
          </div>
        </div>
      </section>
    `;
  }
};

function renderConfigForm() {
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
  const cfg = state.config;
  const rawText = `# Minecraft server properties - BlockHost Generated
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
