/**
 * BlockHost - Application Modals Component
 */
const ModalsComponent = {
  template() {
    return `
      <!-- Modal: Create New Server -->
      <div class="modal-overlay" id="modal-create-server">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Vytvořit nový Minecraft server</div>
            <button class="modal-close" onclick="closeModal('modal-create-server')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label" for="new-server-name">Název serveru</label>
              <input type="text" class="form-control" id="new-server-name" placeholder="např. Survival s kamarády, Creative Lab">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="new-server-core">Serverové jádro & Verze</label>
                <select class="form-control" id="new-server-core">
                  <option value="Paper 1.20.4" selected>Paper 1.20.4 (Doporučeno)</option>
                  <option value="Purpur 1.20.4">Purpur 1.20.4 (Vysoký výkon)</option>
                  <option value="Fabric 1.20.4">Fabric 1.20.4 (Módy)</option>
                  <option value="Spigot 1.20.4">Spigot 1.20.4</option>
                  <option value="Vanilla 1.20.4">Vanilla 1.20.4</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="new-server-profile">Výkonový profil</label>
                <select class="form-control" id="new-server-profile">
                  <!-- Populated via JS -->
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="new-server-gamemode">Herní mód</label>
                <select class="form-control" id="new-server-gamemode">
                  <option value="survival" selected>Survival (Přežití)</option>
                  <option value="creative">Creative (Tvořivý)</option>
                  <option value="adventure">Adventure (Dobrodružný)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="new-server-difficulty">Obtížnost</label>
                <select class="form-control" id="new-server-difficulty">
                  <option value="peaceful">Peaceful</option>
                  <option value="easy">Easy</option>
                  <option value="normal" selected>Normal</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="new-server-max-players">Max. počet hráčů</label>
                <div class="number-stepper">
                  <button type="button" class="stepper-btn" data-step="-1" aria-label="Snížit počet hráčů">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  </button>
                  <input type="number" class="form-control" id="new-server-max-players" min="1" max="500" value="20">
                  <button type="button" class="stepper-btn" data-step="1" aria-label="Zvýšit počet hráčů">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  </button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="new-server-port">Port serveru</label>
                <div class="number-stepper">
                  <button type="button" class="stepper-btn" data-step="-1" aria-label="Snížit port">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  </button>
                  <input type="number" class="form-control" id="new-server-port" min="1024" max="65535" value="25566">
                  <button type="button" class="stepper-btn" data-step="1" aria-label="Zvýšit port">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  </button>
                </div>
              </div>
            </div>
            <label class="switch-label">
              <span>Spustit server ihned po vytvoření</span>
              <input type="checkbox" id="new-server-autostart" checked>
            </label>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('modal-create-server')">Zrušit</button>
            <button class="btn btn-primary" id="btn-confirm-create-server">Vytvořit server</button>
          </div>
        </div>
      </div>

      <!-- Modal: Launch Event -->
      <div class="modal-overlay" id="modal-event">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Spustit dočasný event (Event Booster)</div>
            <button class="modal-close" onclick="closeModal('modal-event')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label" for="event-input-name">Název herní události</label>
              <input type="text" class="form-control" id="event-input-name" value="Sobotní BedWars Turnaj">
            </div>
            <div class="form-group">
              <label class="form-label" for="event-select-profile">Cílový vysokovýkonový profil</label>
              <select class="form-control" id="event-select-profile">
                <!-- Populated via JS -->
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="event-duration">Doba trvání eventu</label>
              <select class="form-control" id="event-duration">
                <option value="1">1 minuta (Rychlý demo test)</option>
                <option value="30">30 minut</option>
                <option value="60">1 hodina</option>
                <option value="120" selected>2 hodiny</option>
                <option value="240">4 hodiny</option>
              </select>
              <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 4px;">
                Po vypršení limitu se server automaticky a bezpečně vrátí na standardní profil.
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('modal-event')">Zrušit</button>
            <button class="btn btn-warning" id="btn-confirm-launch-event">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              Aktivovat event nyní
            </button>
          </div>
        </div>
      </div>

      <!-- Modal: Add Schedule Rule -->
      <div class="modal-overlay" id="modal-add-schedule">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Přidat pravidlo plánovače</div>
            <button class="modal-close" onclick="closeModal('modal-add-schedule')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label" for="sch-rule-name">Název pravidla</label>
              <input type="text" class="form-control" id="sch-rule-name" placeholder="např. Noční útlum spotřeby">
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-rule-profile">Přepnout na profil</label>
              <select class="form-control" id="sch-rule-profile">
                <!-- Populated via JS -->
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-rule-time">Čas aktivace (HH:MM)</label>
              <input type="time" class="form-control" id="sch-rule-time" value="01:00">
            </div>
            <div class="form-group">
              <label class="form-label">Dny v týdnu</label>
              <div class="day-picker">
                <label class="day-pill"><input type="checkbox" name="sch-day" value="Po" checked><span>Po</span></label>
                <label class="day-pill"><input type="checkbox" name="sch-day" value="Út" checked><span>Út</span></label>
                <label class="day-pill"><input type="checkbox" name="sch-day" value="St" checked><span>St</span></label>
                <label class="day-pill"><input type="checkbox" name="sch-day" value="Čt" checked><span>Čt</span></label>
                <label class="day-pill"><input type="checkbox" name="sch-day" value="Pá" checked><span>Pá</span></label>
                <label class="day-pill"><input type="checkbox" name="sch-day" value="So"><span>So</span></label>
                <label class="day-pill"><input type="checkbox" name="sch-day" value="Ne"><span>Ne</span></label>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('modal-add-schedule')">Zrušit</button>
            <button class="btn btn-primary" id="btn-save-schedule">Přidat pravidlo</button>
          </div>
        </div>
      </div>

      <!-- Modal: Add Player / Whitelist / Ban -->
      <div class="modal-overlay" id="modal-add-player">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Přidat hráče do systému</div>
            <button class="modal-close" onclick="closeModal('modal-add-player')">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label" for="player-add-name">Herní přezdívka (Minecraft Nick)</label>
              <input type="text" class="form-control" id="player-add-name" placeholder="např. Notch, AlexCZ">
            </div>
            <div class="form-group">
              <label class="form-label" for="player-add-action">Požadovaná akce</label>
              <select class="form-control" id="player-add-action">
                <option value="whitelist">Přidat na Whitelist (Povolit vstup)</option>
                <option value="ban">Zabanovat hráče (Ban)</option>
                <option value="simulate_join">Simulovat připojení na server</option>
              </select>
            </div>
            <div class="form-group" id="ban-reason-group" style="display: none;">
              <label class="form-label" for="player-add-reason">Důvod banu</label>
              <input type="text" class="form-control" id="player-add-reason" value="Porušení pravidel serveru">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('modal-add-player')">Zrušit</button>
            <button class="btn btn-primary" id="btn-confirm-add-player">Provést akci</button>
          </div>
        </div>
      </div>

      <!-- Modal: Confirm Restore Backup -->
      <div class="modal-overlay" id="modal-restore-backup">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Potvrdit obnovu zálohy</div>
            <button class="modal-close" onclick="closeModal('modal-restore-backup')">&times;</button>
          </div>
          <div class="modal-body">
            <p class="title-with-icon" style="color: var(--accent-red); margin-bottom: 12px; font-weight: 600;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
              Varování: Obnova zálohy přepíše aktuální stav světa a konfiguraci!
            </p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;" id="restore-backup-desc">
              Opravdu si přejete obnovit server z vybrané zálohy? Server bude během procesu automaticky restartován.
            </p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal('modal-restore-backup')">Zrušit</button>
            <button class="btn btn-danger" id="btn-confirm-restore">Obnovit a restartovat server</button>
          </div>
        </div>
      </div>
    `;
  }
};
