/**
 * BlockHost - Scheduler & Events View
 */
const SchedulerView = {
  template() {
    return `
      <section class="view-section" id="view-scheduler">
        <div class="section-header">
          <div>
            <h2>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Plánovač & Dočasné eventy
            </h2>
            <div class="section-subtitle">Automatické přepínání profilů podle rozvrhu a správa komunitních eventů</div>
          </div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn btn-warning" onclick="openModal('modal-event')">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              Spustit dočasný event
            </button>
            <button class="btn btn-primary" onclick="openModal('modal-add-schedule')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Přidat pravidlo plánovače
            </button>
          </div>
        </div>

        <!-- Temporary Event Status Widget -->
        <div class="card" style="margin-bottom: 24px;" id="event-manager-card">
          <div class="card-title">
            <span class="title-with-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary-bright)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              Jednorázový event (Event Booster)
            </span>
            <span class="status-indicator online" id="event-badge-status" style="font-size: 0.7rem;">Připraven</span>
          </div>
          <p style="color: var(--text-secondary); font-size: 0.88rem; margin-bottom: 16px;">
            Pořádáte turnaj, drop party nebo velký stream? Spusťte dočasný event. BlockHost okamžitě navýší RAM a vCPU a po vypršení zadaného času se server automaticky vrátí k původnímu profilu bez rizika přečerpání rozpočtu.
          </p>
          <div id="event-active-details" style="display: none; background: var(--bg-input); padding: 16px; border-radius: 8px; border: 1px solid var(--accent-purple);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <h4 id="event-active-name" style="color: var(--accent-purple); font-size: 1.1rem;">Název eventu</h4>
                <div style="font-size: 0.85rem; color: var(--text-secondary);" id="event-active-profile">Profil: Ultra (16 GB)</div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 1.4rem; font-weight: 700; color: var(--accent-amber);" id="event-active-time-left">01:59:40</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">zbývající čas</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Schedule Rules Table -->
        <div class="card">
          <div class="card-title">Pravidla automatického časovače</div>
          <div class="schedule-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Název pravidla</th>
                  <th>Dny v týdnu</th>
                  <th>Čas aktivace</th>
                  <th>Cílový profil</th>
                  <th>Stav</th>
                  <th style="text-align: right;">Akce</th>
                </tr>
              </thead>
              <tbody id="schedule-table-body">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;
  }
};

function renderScheduler() {
  const tbody = document.getElementById('schedule-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (state.schedules.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Žádná aktivní pravidla plánovače.</td></tr>`;
    return;
  }

  state.schedules.forEach(item => {
    const profile = state.profiles.find(p => p.id === item.targetProfileId) || { name: item.targetProfileId };
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Název pravidla"><strong>${item.name}</strong></td>
      <td data-label="Dny v týdnu">
        <div class="day-badges-wrap">${item.days.map(d => `<span class="day-badge">${d}</span>`).join(' ')}</div>
      </td>
      <td data-label="Čas aktivace"><strong>${item.time}</strong></td>
      <td data-label="Cílový profil"><span style="color: var(--accent-green); font-weight: 600;">${profile.name}</span></td>
      <td data-label="Stav">
        <label class="toggle-inline">
          <input type="checkbox" class="toggle-switch" ${item.enabled ? 'checked' : ''} onchange="toggleSchedule('${item.id}', this.checked)">
          <span style="font-size: 0.8rem; color: ${item.enabled ? 'var(--accent-green)' : 'var(--text-muted)'};">
            ${item.enabled ? 'Aktivní' : 'Vypnuto'}
          </span>
        </label>
      </td>
      <td data-label="Akce" class="table-actions">
        <button class="btn btn-secondary btn-sm" onclick="deleteSchedule('${item.id}')">Smazat</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function toggleSchedule(id, enabled) {
  const rule = state.schedules.find(s => s.id === id);
  if (rule) {
    rule.enabled = enabled;
    saveState();
    renderScheduler();
    showToast(`Pravidlo "${rule.name}" bylo ${enabled ? 'aktivováno' : 'deaktivováno'}.`);
  }
}

function deleteSchedule(id) {
  state.schedules = state.schedules.filter(s => s.id !== id);
  saveState();
  renderScheduler();
  showToast('Pravidlo plánovače bylo odstraněno.');
}

function checkActiveEvent() {
  const banner = document.getElementById('event-banner');
  const eventDetails = document.getElementById('event-active-details');
  const eventBadge = document.getElementById('event-badge-status');

  if (!state.activeEvent) {
    if (banner) banner.style.display = 'none';
    if (eventDetails) eventDetails.style.display = 'none';
    if (eventBadge) {
      eventBadge.className = 'status-indicator online';
      eventBadge.textContent = 'Žádný aktivní event';
    }
    return;
  }

  const now = Date.now();
  const diffMs = state.activeEvent.endsAt - now;

  if (diffMs <= 0) {
    const finishedEvent = state.activeEvent;
    state.activeEvent = null;
    activateProfile(finishedEvent.originalProfileId, true);
    addLog('SYSTEM', `[BlockHost Event] Event "${finishedEvent.name}" skončil. Profil automaticky vrácen na výchozí.`);
    showToast(`Event "${finishedEvent.name}" skončil. Server se vrátil na původní profil.`, 'warning');
    saveState();
    renderAllViews();
    return;
  }

  const minsLeft = Math.floor(diffMs / 60000);
  const secsLeft = Math.floor((diffMs % 60000) / 1000);
  const timeStr = `${String(minsLeft).padStart(2, '0')}:${String(secsLeft).padStart(2, '0')}`;

  const prof = state.profiles.find(p => p.id === state.activeEvent.profileId) || { name: 'Ultra', ram: 16 };

  if (banner) {
    banner.style.display = 'flex';
    document.getElementById('event-banner-text').innerHTML = `<strong>${state.activeEvent.name}:</strong> Aktivní profil <strong>${prof.name} (${prof.ram} GB RAM)</strong>.`;
    document.getElementById('event-timer').textContent = timeStr;
  }

  if (eventDetails) {
    eventDetails.style.display = 'block';
    document.getElementById('event-active-name').textContent = state.activeEvent.name;
    document.getElementById('event-active-profile').textContent = `Profil: ${prof.name} (${prof.ram} GB RAM, ${formatPrice(prof.price)} Kč/h)`;
    document.getElementById('event-active-time-left').textContent = timeStr;
  }

  if (eventBadge) {
    eventBadge.className = 'status-indicator online';
    eventBadge.textContent = 'PROBÍHÁ EVENT';
  }
}
