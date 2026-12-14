/**
 * BlockHost - User Authentication & Session Helpers
 * Stores user accounts and current session in localStorage.
 */

const AUTH_USER_KEY = 'blockhost_current_user';
const AUTH_ACCOUNTS_KEY = 'blockhost_accounts';

function getStoredAccounts() {
  try {
    const raw = localStorage.getItem(AUTH_ACCOUNTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Chyba při čtení účtů:', err);
  }
  return [
    {
      name: 'Demo Admin',
      email: 'demo@blockhost.cz',
      password: 'blockhost123',
      isNewAccount: false
    }
  ];
}

function saveStoredAccounts(accounts) {
  localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function loginUser(email, password) {
  const accounts = getStoredAccounts();
  const normalized = email.trim().toLowerCase();
  const found = accounts.find(acc => acc.email.toLowerCase() === normalized);

  if (!found || found.password !== password) {
    return { ok: false, error: 'Nesprávný e-mail nebo heslo.' };
  }

  const sessionUser = { name: found.name, email: found.email };
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
}

function registerUser(name, email, password) {
  const accounts = getStoredAccounts();
  const normalized = email.trim().toLowerCase();

  if (accounts.some(acc => acc.email.toLowerCase() === normalized)) {
    return { ok: false, error: 'Účet s tímto e-mailem již existuje.' };
  }

  const newAccount = {
    name: name.trim(),
    email: normalized,
    password,
    isNewAccount: true
  };

  accounts.push(newAccount);
  saveStoredAccounts(accounts);

  const sessionUser = { name: newAccount.name, email: newAccount.email };
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
}

function logoutUser() {
  localStorage.removeItem(AUTH_USER_KEY);
  window.location.href = 'login.html';
}

function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}
