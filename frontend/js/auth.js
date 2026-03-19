/* ============================================================
   auth.js — Handles login page logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Redirect if already logged in
  if (getToken()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form = document.getElementById('login-form');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const togglePwd = document.getElementById('toggle-password');
  const submitBtn = document.getElementById('login-btn');
  const errorDiv = document.getElementById('login-error');

  // Toggle password visibility
  if (togglePwd) {
    togglePwd.addEventListener('click', () => {
      const isPwd = passwordInput.type === 'password';
      passwordInput.type = isPwd ? 'text' : 'password';
      togglePwd.textContent = isPwd ? '🙈' : '👁️';
    });
  }

  // Form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorDiv.classList.add('hidden');

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
      showError('Please enter your username and password.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;border-top-color:white;margin-right:8px;"></span> Signing in...';

    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    submitBtn.disabled = false;
    submitBtn.innerHTML = '🔓 Sign In';

    if (!result) return;

    if (result.ok && result.data.success) {
      saveAuth(result.data.token, result.data.user);
      showToast('Welcome back, ' + result.data.user.username + '!', 'success');
      setTimeout(() => window.location.href = 'dashboard.html', 700);
    } else {
      showError(result.data.message || 'Login failed. Please try again.');
    }
  });

  function showError(msg) {
    errorDiv.textContent = msg;
    errorDiv.classList.remove('hidden');
    errorDiv.style.animation = 'none';
    setTimeout(() => errorDiv.style.animation = '', 10);
  }

  // Demo credentials helper
  document.querySelectorAll('.demo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      usernameInput.value = btn.dataset.user;
      passwordInput.value = 'password';
    });
  });
});
