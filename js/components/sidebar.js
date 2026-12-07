/**
 * BlockHost - Sidebar Navigation Component
 */
const SidebarComponent = {
  template() {
    return `
      <aside class="sidebar" id="sidebar">
        <div class="brand">
          <div class="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 17 12 22 22 17"></polyline>
              <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
          </div>
          <div class="brand-text">
            <h1>BlockHost</h1>
            <span>Minecraft Server Manager</span>
          </div>
        </div>

        <!-- Custom Server Switcher -->
        <div class="server-switcher-wrap" id="server-switcher-wrap">
          <button type="button" class="server-selector-trigger" id="server-switcher-trigger" aria-expanded="false" aria-haspopup="listbox">
            <div class="server-avatar-wrap">
              <div class="server-avatar" id="sidebar-server-avatar">BH</div>
              <span class="server-mini-dot online" id="sidebar-server-dot"></span>
            </div>
            <div class="server-info-mini">
              <div class="name" id="sidebar-server-name">BlockHost SMP</div>
              <div class="ip" id="sidebar-server-ip">mc.blockhost.cz:25565</div>
            </div>
            <svg class="switcher-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>

          <div class="server-switcher-menu" id="server-switcher-menu" role="listbox">
            <div class="server-switcher-header">
              <span>Vaše servery</span>
              <span class="server-count-pill" id="server-count-pill">1</span>
            </div>
            <div class="server-switcher-list" id="server-switcher-list">
              <!-- Dynamically populated -->
            </div>
            <div class="server-switcher-footer">
              <button type="button" class="btn btn-primary btn-sm" id="btn-open-create-server" style="flex: 1; justify-content: center;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Nový server
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-delete-server" title="Smazat aktuální server">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Navigation Menu -->
        <ul class="nav-menu">
          <li class="nav-item">
            <button class="nav-btn active" data-view="dashboard">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
              Dashboard
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-btn" data-view="profiles">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
              Výkonové profily
              <span class="nav-badge" id="nav-active-profile-badge">Standard</span>
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-btn" data-view="scheduler">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Plánovač & Eventy
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-btn" data-view="players">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              Správa hráčů
              <span class="nav-badge" id="nav-players-count">4</span>
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-btn" data-view="config">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
              Konfigurace serveru
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-btn" data-view="backups">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              Zálohy a obnova
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-btn" data-view="console">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
              Webová konzole
            </button>
          </li>
        </ul>

        <div class="sidebar-footer">
          <div><strong>BlockHost v1.0</strong></div>
          <div>Autor: Daniel Krejčí</div>
          <a href="docs/Krejčí_Daniel.md" target="_blank" class="sidebar-doc-link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            Dokumentace projektu (.md)
          </a>
        </div>
      </aside>
    `;
  }
};
