/**
 * BlockHost - Performance Profiles View
 */
const ProfilesView = {
  template() {
    return `
      <section class="view-section" id="view-profiles">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              Výkonové profily serveru
            </h2>
            <div class="section-subtitle">Přepínejte konfigurace hardwaru podle potřeb komunity a šetřete náklady</div>
          </div>
        </div>

        <div class="profiles-grid" id="profiles-container">
          <!-- Dynamically populated profiles -->
        </div>

        <!-- Cost Calculation Explanation Box -->
        <div class="card" style="margin-top: 24px;">
          <div class="card-title">
            <span class="title-with-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              Jak v BlockHost funguje dynamické řízení výkonu?
            </span>
          </div>
          <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 12px;">
            Tradiční hostingy účtují fixní měsíční poplatek za maximální výkon bez ohledu na to, zda na serveru někdo hraje. V BlockHost platíte pouze za skutečně aktivní profil. 
            Můžete nastavit automatický plánovač, který přes noc server přepne do úsporného <strong>Eco</strong> profilu a odpoledne automaticky navýší kapacitu na <strong>Standard</strong> nebo <strong>Ultra</strong>.
          </p>
        </div>
      </section>
    `;
  }
};

function renderProfiles() {
  const container = document.getElementById('profiles-container');
  if (!container) return;

  const selectEventProfile = document.getElementById('event-select-profile');
  const selectScheduleProfile = document.getElementById('sch-rule-profile');
  const selectNewServerProfile = document.getElementById('new-server-profile');

  container.innerHTML = '';
  if (selectEventProfile) selectEventProfile.innerHTML = '';
  if (selectScheduleProfile) selectScheduleProfile.innerHTML = '';
  if (selectNewServerProfile) selectNewServerProfile.innerHTML = '';

  state.profiles.forEach(p => {
    const isActive = p.id === state.activeProfileId;
    const card = document.createElement('div');
    card.className = `profile-card ${isActive ? 'active-profile' : ''}`;

    card.innerHTML = `
      ${isActive ? '<span class="active-profile-badge">Aktivní Profil</span>' : ''}
      <div class="profile-header">
        <h3 class="profile-name">${p.name}</h3>
        <p class="profile-desc">${p.description}</p>
      </div>
      <div class="profile-price">
        <span class="price-amount">${formatPrice(p.price)} Kč</span>
        <span class="price-unit">/ hodina</span>
      </div>
      <ul class="profile-specs">
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
          <strong>${p.ram} GB</strong> RAM paměť
        </li>
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect></svg>
          <strong>${p.vcpu} vCPU</strong> dedikovaná jádra
        </li>
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Automatické NVMe zálohování
        </li>
        <li>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Dynamické přepínání bez výpadku
        </li>
      </ul>
      <div style="margin-top: auto;">
        ${isActive
          ? `<button class="btn btn-secondary" style="width: 100%; justify-content: center;" disabled>Aktuálně aktivní</button>`
          : `<button class="btn btn-primary" style="width: 100%; justify-content: center;" onclick="activateProfile('${p.id}')">Přepnout na tento profil</button>`
        }
      </div>
    `;

    container.appendChild(card);

    if (selectEventProfile) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.ram} GB RAM, ${formatPrice(p.price)} Kč/h)`;
      if (p.id === 'ultra') opt.selected = true;
      selectEventProfile.appendChild(opt);
    }

    if (selectScheduleProfile) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.ram} GB RAM)`;
      selectScheduleProfile.appendChild(opt);
    }

    if (selectNewServerProfile) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.ram} GB, ${formatPrice(p.price)} Kč/h)`;
      if (p.id === 'standard') opt.selected = true;
      selectNewServerProfile.appendChild(opt);
    }
  });
}

function activateProfile(profileId, isAutomatic = false, eventTrigger = false) {
  const target = state.profiles.find(p => p.id === profileId);
  if (!target) return;

  state.activeProfileId = profileId;
  saveState();
  renderAllViews();

  addLog('INFO', `[BlockHost] Profil změněn na: ${target.name} (${target.ram} GB RAM, ${target.vcpu} vCPU)`);
  if (!isAutomatic) {
    showToast(`Profil byl úspěšně přepnut na: ${target.name}`);
  }
}
