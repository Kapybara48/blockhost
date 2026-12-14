/**
 * BlockHost - Scheduler & Events Controller
 * Markup lives in views/scheduler.html.
 */

function renderScheduler() {
  const tbody = document.getElementById('schedule-table-body');
  if (!tbody || !getActiveServer()) return;

  tbody.innerHTML = '';
  if (state.schedules.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Žádná aktivní pravidla plánovače.</td></tr>';
    return;
  }

  state.schedules.forEach(item => {
    const profile = state.profiles.find(p => p.id === item.targetProfileId) || { name: item.targetProfileId };
    const tr = document.createElement('tr');
    const timeDisplay = item.endTime
      ? `${escapeHtml(item.time)} – ${escapeHtml(item.endTime)}`
      : `${escapeHtml(item.time)} <span style="color: var(--text-muted); font-weight: 400;">(trvale)</span>`;
    tr.innerHTML = `
      <td data-label="Název pravidla"><strong>${escapeHtml(item.name)}</strong></td>
      <td data-label="Dny v týdnu">
        <div class="day-badges-wrap">${item.days.map(d => `<span class="day-badge">${escapeHtml(d)}</span>`).join(' ')}</div>
      </td>
      <td data-label="Čas (od – do)"><strong>${timeDisplay}</strong></td>
      <td data-label="Cílový profil"><span style="color: var(--accent-green); font-weight: 600;">${escapeHtml(profile.name)}</span></td>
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
  if (!rule) return;

  rule.enabled = enabled;
  saveState();
  renderScheduler();
  showToast(`Pravidlo "${rule.name}" bylo ${enabled ? 'aktivováno' : 'deaktivováno'}.`);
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

  if (!getActiveServer() || !state.activeEvent) {
    if (banner) banner.style.display = 'none';
    if (eventDetails) eventDetails.style.display = 'none';
    if (eventBadge) {
      eventBadge.className = 'status-indicator online';
      eventBadge.textContent = 'Žádný aktivní event';
    }
    return;
  }

  const diffMs = state.activeEvent.endsAt - Date.now();
  if (diffMs <= 0) {
    const finished = state.activeEvent;
    state.activeEvent = null;
    activateProfile(finished.originalProfileId, true);
    addLog('SYSTEM', `[BlockHost Event] Event "${finished.name}" skončil. Profil automaticky vrácen.`);
    showToast(`Event "${finished.name}" skončil. Server se vrátil na původní profil.`, 'warning');
    saveState();
    renderAllViews();
    return;
  }

  const minsLeft = Math.floor(diffMs / 60000);
  const secsLeft = Math.floor((diffMs % 60000) / 1000);
  const timeStr = `${String(minsLeft).padStart(2, '0')}:${String(secsLeft).padStart(2, '0')}`;
  const prof = state.profiles.find(p => p.id === state.activeEvent.profileId) || { name: 'Ultra', ram: 16, price: 2.2 };

  if (banner) {
    banner.style.display = 'flex';
    document.getElementById('event-banner-text').innerHTML =
      `<strong>${escapeHtml(state.activeEvent.name)}:</strong> Aktivní profil <strong>${escapeHtml(prof.name)} (${prof.ram} GB RAM)</strong>.`;
    document.getElementById('event-timer').textContent = timeStr;
  }

  if (eventDetails) {
    eventDetails.style.display = 'flex';
    document.getElementById('event-active-name').textContent = state.activeEvent.name;
    document.getElementById('event-active-profile').textContent = `Profil: ${prof.name} (${prof.ram} GB RAM, ${formatPrice(prof.price)} kr/h)`;
    document.getElementById('event-active-time-left').textContent = timeStr;
  }

  if (eventBadge) {
    eventBadge.className = 'status-indicator online';
    eventBadge.textContent = 'PROBÍHÁ EVENT';
  }
}
