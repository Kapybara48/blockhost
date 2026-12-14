/**
 * BlockHost - Credits & Billing View Controller
 */

let pendingCreditPurchase = null;

function getServerHourlyRate(server) {
  const profile = appState.profiles.find(p => p.id === server.activeProfileId) || appState.profiles[1];
  return Number(profile.price) || 0;
}

function getTotalBurnRate() {
  return appState.servers
    .filter(srv => srv.serverStatus === 'online')
    .reduce((sum, srv) => sum + getServerHourlyRate(srv), 0);
}

function addTransaction(description, type, amount) {
  const now = new Date();
  const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);
  appState.transactions.unshift({
    id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    date: dateStr,
    description,
    type,
    amount
  });

  if (appState.transactions.length > 50) {
    appState.transactions.pop();
  }
}

function renderCreditIndicators() {
  const balance = Math.max(0, Number(appState.credits) || 0);
  const formatted = `${formatPrice(balance)} kr`;

  const headerCredits = document.getElementById('header-credits-amount');
  const headerPill = document.getElementById('header-credit-pill');
  const navBadge = document.getElementById('nav-credits-badge');

  if (headerCredits) headerCredits.textContent = formatted;
  if (headerPill) headerPill.classList.toggle('low', balance < 10);
  if (navBadge) navBadge.textContent = `${Math.floor(balance)} kr`;
}

function renderBilling() {
  renderCreditIndicators();

  const balance = Math.max(0, Number(appState.credits) || 0);
  const burnRate = getTotalBurnRate();
  const onlineCount = appState.servers.filter(s => s.serverStatus === 'online').length;

  const balanceEl = document.getElementById('billing-balance');
  const statusEl = document.getElementById('billing-balance-status');
  const burnEl = document.getElementById('billing-burn-rate');
  const onlineEl = document.getElementById('billing-online-servers');
  const hoursEl = document.getElementById('billing-est-hours');
  const daysEl = document.getElementById('billing-est-days');

  if (balanceEl) balanceEl.textContent = `${formatPrice(balance)} kr`;
  if (statusEl) {
    if (balance <= 0) {
      statusEl.textContent = 'Nedostatek kreditů';
      statusEl.style.color = 'var(--accent-red)';
    } else if (balance < 15) {
      statusEl.textContent = 'Nízký zůstatek';
      statusEl.style.color = 'var(--accent-amber)';
    } else {
      statusEl.textContent = 'Aktivní účet';
      statusEl.style.color = 'var(--accent-primary-bright)';
    }
  }

  if (burnEl) burnEl.textContent = `${formatPrice(burnRate)} kr / hod`;
  if (onlineEl) {
    onlineEl.textContent = onlineCount === 1
      ? '1 běžící server'
      : `${onlineCount} běžících serverů`;
  }

  if (hoursEl && daysEl) {
    if (burnRate <= 0) {
      hoursEl.textContent = '∞';
      daysEl.textContent = 'Žádný běžící server';
    } else {
      const estHours = Math.floor(balance / burnRate);
      const estDays = Math.floor(estHours / 24);
      hoursEl.textContent = `${estHours} hod`;
      daysEl.textContent = `~${estDays} dní nonstop`;
    }
  }

  renderTransactionsTable();
}

function renderTransactionsTable() {
  const tbody = document.getElementById('transactions-tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (!appState.transactions || appState.transactions.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 24px;">Zatím neproběhly žádné transakce.</td></tr>`;
    return;
  }

  appState.transactions.forEach(tx => {
    const isPositive = tx.amount >= 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Datum a čas" style="color: var(--text-muted);">${escapeHtml(tx.date)}</td>
      <td data-label="Popis transakce"><strong>${escapeHtml(tx.description)}</strong></td>
      <td data-label="Typ"><span class="day-badge">${escapeHtml(tx.type)}</span></td>
      <td data-label="Částka" style="text-align: right;">
        <strong style="color: ${isPositive ? 'var(--accent-primary-bright)' : 'var(--accent-red)'};">
          ${isPositive ? '+' : '-'}${formatPrice(Math.abs(tx.amount))} kr
        </strong>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function openBuyCreditsModal(credits, bonus, priceCzk) {
  pendingCreditPurchase = {
    credits,
    bonus,
    totalCredits: credits + bonus,
    priceCzk
  };

  const label = bonus > 0
    ? `${credits} kreditů (+${bonus} bonus)`
    : `${credits} kreditů`;

  document.getElementById('checkout-package-label').textContent = label;
  document.getElementById('checkout-credits-total').textContent = `${pendingCreditPurchase.totalCredits} kreditů`;
  document.getElementById('checkout-price-czk').textContent = `${priceCzk} Kč`;

  openModal('modal-buy-credits');
}

function confirmBuyCredits() {
  if (!pendingCreditPurchase) return;
  const method = document.getElementById('checkout-payment-method').value;
  const { totalCredits, priceCzk } = pendingCreditPurchase;

  appState.credits = Number((appState.credits + totalCredits).toFixed(4));
  addTransaction(`Dobití kreditů (${method}, ${priceCzk} Kč)`, 'Dobití', totalCredits);
  pendingCreditPurchase = null;

  saveState();
  closeModal('modal-buy-credits');
  renderAllViews();
  showToast(`Na váš účet bylo připsáno ${totalCredits} kreditů!`);
}

function simulateOneHourBilling() {
  const burnRate = getTotalBurnRate();
  if (burnRate <= 0) {
    showToast('Momentálně neběží žádný server, žádné kredity nebyly odečteny.', 'warning');
    return;
  }

  const charged = Math.min(appState.credits, burnRate);
  appState.credits = Math.max(0, Number((appState.credits - burnRate).toFixed(4)));
  addTransaction(`Provoz běžících serverů (1 hodina)`, 'Spotřeba', -charged);

  if (appState.credits <= 0) {
    stopAllServersForNoCredits();
  } else {
    showToast(`Odečteno ${formatPrice(charged)} kr za 1 hodinu provozu.`);
  }

  saveState();
  renderAllViews();
}

function stopAllServersForNoCredits() {
  appState.servers.forEach(srv => {
    if (srv.serverStatus !== 'offline') {
      srv.serverStatus = 'offline';
      srv.metrics.cpu = 0;
      srv.metrics.ramUsed = 0;
      srv.metrics.tps = 0;
      addLog('ERROR', '[BlockHost Wallet] Došly kredity na účtu. Server byl automaticky zastaven.', srv);
    }
  });
  showToast('Došly vám kredity! Běžící servery byly automaticky zastaveny.', 'error');
}
