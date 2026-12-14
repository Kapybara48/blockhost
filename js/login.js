/**
 * BlockHost - Login & Registration Page Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // Redirect straight to panel if already signed in
  if (getCurrentUser()) {
    window.location.href = 'panel.html';
    return;
  }

  const tabLogin = document.getElementById('auth-tab-login');
  const tabRegister = document.getElementById('auth-tab-register');
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');

  function showTab(mode) {
    const isRegister = mode === 'register';
    tabLogin.classList.toggle('active', !isRegister);
    tabRegister.classList.toggle('active', isRegister);
    formLogin.style.display = isRegister ? 'none' : 'block';
    formRegister.style.display = isRegister ? 'block' : 'none';
  }

  tabLogin.addEventListener('click', () => showTab('login'));
  tabRegister.addEventListener('click', () => showTab('register'));

  // Open registration tab if linked via login.html?tab=register
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'register') {
    showTab('register');
  }

  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const result = loginUser(email, password);
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }

    window.location.href = 'panel.html';
  });

  formRegister.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    if (!name || !email || password.length < 6) {
      showToast('Vyplňte všechna pole (heslo min. 6 znaků).', 'error');
      return;
    }

    const result = registerUser(name, email, password);
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }

    window.location.href = 'panel.html';
  });
});
