/**
 * BlockHost - Top Header & Active Event Banner Component
 */
const HeaderComponent = {
  template() {
    return `
      <!-- Top Header -->
      <header class="app-header">
        <div class="header-left">
          <button class="mobile-nav-toggle" id="mobile-nav-toggle" aria-label="Toggle navigation">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>

          <div class="status-indicator online" id="server-status-pill">
            <span class="status-dot"></span>
            <span id="server-status-text">ONLINE</span>
          </div>

          <div class="header-meta">
            <span>Verze: <strong id="header-version">Paper 1.20.4</strong></span>
            <span>Aktivní profil: <strong id="header-profile">Standard (6 GB)</strong></span>
            <span>Uptime: <strong id="header-uptime">00:00:00</strong></span>
          </div>
        </div>

        <div class="header-actions">
          <button class="btn btn-primary" id="btn-start" title="Spustit server">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            Spustit
          </button>
          <button class="btn btn-warning" id="btn-restart" title="Restartovat server">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
            Restartovat
          </button>
          <button class="btn btn-danger" id="btn-stop" title="Zastavit server">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16"></rect></svg>
            Zastavit
          </button>
        </div>
      </header>

      <!-- Event Banner (Shown when temporary event profile is active) -->
      <div class="event-alert-banner" id="event-banner" style="display: none;">
        <div class="event-banner-content">
          <span class="event-badge">Aktivní Herní Event</span>
          <span id="event-banner-text"><strong>Turnaj BedWars:</strong> Dočasný profil Ultra aktivní (16 GB RAM).</span>
          <span>Zbývá: <strong id="event-timer">00:00</strong></span>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-end-event">Ukončit event nyní</button>
      </div>
    `;
  }
};
