/* ============================================================
   users.js — User Login Management Page
   ============================================================ */

let allUsers = [];
let activeTab = 'student';
let selectedStudentForLogin = null;
let resetTargetId = null;
let suggestedUsername = '';

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  if (!requireAdmin()) { window.location.href = 'dashboard.html'; return; }
  renderUserInfo();
  setActiveNav('users');
  await loadUsers();
  setupSearch();
  setupStudentSuggest();
  document.getElementById('create-login-btn').addEventListener('click', openCreateModal);

  // Check if we came from Students page with a prefill request
  const prefill = sessionStorage.getItem('prefill_student');
  if (prefill) {
    sessionStorage.removeItem('prefill_student');
    const student = JSON.parse(prefill);
    openCreateModal();
    selectStudentForLogin(student);
  }
});

// ─── Load & Render Users ──────────────────────────────────
async function loadUsers() {
  const result = await apiRequest('/auth/users');
  if (!result || !result.ok) return;
  allUsers = result.data.data;
  renderStats(allUsers);
  renderUsersTable(allUsers);
}

function renderStats(users) {
  const students = users.filter(u => u.role === 'student').length;
  const admins   = users.filter(u => u.role === 'admin').length;
  document.getElementById('stat-total').textContent    = users.length;
  document.getElementById('stat-students').textContent = students;
  document.getElementById('stat-admins').textContent   = admins;
}

function renderUsersTable(users) {
  const tbody = document.getElementById('users-tbody');
  if (!users.length) {
    tbody.innerHTML = `
      <tr><td colspan="5">
        <div class="empty-state"><div class="empty-icon">👤</div><p>No user accounts found.</p></div>
      </td></tr>`;
    return;
  }

  const currentUser = getUser();
  tbody.innerHTML = users.map((u, i) => `
    <tr style="animation-delay:${i * 40}ms">
      <td style="color:var(--text-muted);font-size:13px;">#${u.id}</td>
      <td>
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:50%;background:${u.role === 'admin' ? 'linear-gradient(135deg,#7c3aed,#a78bfa)' : 'linear-gradient(135deg,#1e40af,#06b6d4)'};display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:15px;">
            ${u.username.charAt(0).toUpperCase()}
          </div>
          <span style="font-weight:600;">${u.username}</span>
          ${u.id === currentUser?.id ? '<span class="badge badge-green" style="font-size:10px;">You</span>' : ''}
        </div>
      </td>
      <td>
        <span class="badge ${u.role === 'admin' ? 'badge-purple' : 'badge-cyan'}">
          ${u.role === 'admin' ? '🛡️ Admin' : '👨‍🎓 Student'}
        </span>
      </td>
      <td style="font-size:13px;color:var(--text-muted);">${formatDate(u.created_at)}</td>
      <td>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-warning btn-sm" onclick="openResetPassword(${u.id}, '${u.username}')" title="Reset Password">
            🔑 Reset Pwd
          </button>
          ${u.id !== currentUser?.id ? `
            <button class="btn btn-danger btn-sm btn-icon" onclick="deleteUser(${u.id}, '${u.username}')" title="Delete">
              🗑️
            </button>
          ` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Search & Filter ──────────────────────────────────────
function setupSearch() {
  document.getElementById('user-search').addEventListener('input', debounce(() => applyFilters()));
  document.getElementById('role-filter').addEventListener('change', () => applyFilters());
}

function applyFilters() {
  const search = document.getElementById('user-search').value.trim().toLowerCase();
  const role   = document.getElementById('role-filter').value;
  const filtered = allUsers.filter(u => {
    const matchSearch = !search || u.username.toLowerCase().includes(search);
    const matchRole   = !role   || u.role === role;
    return matchSearch && matchRole;
  });
  renderUsersTable(filtered);
}

// ─── Create Login Modal ───────────────────────────────────
function openCreateModal() {
  selectedStudentForLogin = null;
  suggestedUsername = '';
  document.getElementById('student-suggest-input').value = '';
  document.getElementById('su-username').value = '';
  document.getElementById('au-username').value = '';
  document.getElementById('new-password').value = '';
  document.getElementById('confirm-password').value = '';
  document.getElementById('strength-bar').style.background = '#e2e8f0';
  document.getElementById('strength-label').textContent = '';
  document.getElementById('create-error').classList.add('hidden');
  document.getElementById('selected-student-card').classList.add('hidden');
  document.getElementById('username-suggestion').textContent = '';
  document.getElementById('username-suggest-btn').classList.add('hidden');
  switchTab('student');
  openModal('create-login-modal');
}

function switchTab(tab) {
  activeTab = tab;
  const isStudent = tab === 'student';
  document.getElementById('student-tab').classList.toggle('hidden', !isStudent);
  document.getElementById('admin-tab').classList.toggle('hidden', isStudent);
  document.getElementById('tab-student').className = isStudent ? 'btn btn-primary' : 'btn btn-ghost';
  document.getElementById('tab-student').style.flex = '1';
  document.getElementById('tab-student').style.justifyContent = 'center';
  document.getElementById('tab-admin').className = isStudent ? 'btn btn-ghost' : 'btn btn-primary';
  document.getElementById('tab-admin').style.flex = '1';
  document.getElementById('tab-admin').style.justifyContent = 'center';
  document.getElementById('create-modal-title').textContent = isStudent ? '🔑 Create Student Login' : '🛡️ Create Admin Login';
}

// ─── Student Autocomplete ─────────────────────────────────
function setupStudentSuggest() {
  const input = document.getElementById('student-suggest-input');
  const list  = document.getElementById('student-suggest-list');

  input.addEventListener('input', debounce(async () => {
    const term = input.value.trim();
    if (term.length < 2) { list.innerHTML = ''; list.classList.add('hidden'); return; }

    const result = await apiRequest(`/students?search=${encodeURIComponent(term)}&limit=8`);
    if (!result || !result.ok) return;
    const students = result.data.data;

    if (!students.length) {
      list.innerHTML = '<div style="padding:12px;color:var(--text-muted);font-size:14px;">No students found</div>';
    } else {
      list.innerHTML = students.map(s => `
        <div onclick="selectStudentForLogin(${JSON.stringify(s).replace(/"/g, '&quot;')})"
          style="padding:12px 16px;cursor:pointer;border-bottom:1px solid #f1f5f9;transition:background 0.15s;"
          onmouseover="this.style.background='#eff6ff'" onmouseout="this.style.background=''">
          <div style="font-weight:600;font-size:14px;">${s.full_name}</div>
          <div style="font-size:12px;color:var(--text-muted);">${s.reg_number} · ${s.department} · Sem ${s.semester}</div>
        </div>
      `).join('');
    }
    list.classList.remove('hidden');
  }));

  document.addEventListener('click', e => {
    if (!e.target.closest('#suggest-wrapper')) {
      list.innerHTML = '';
      list.classList.add('hidden');
    }
  });
}

function selectStudentForLogin(student) {
  selectedStudentForLogin = student;

  // Show student card
  const card = document.getElementById('selected-student-card');
  document.getElementById('sel-avatar').textContent = student.full_name.charAt(0);
  document.getElementById('sel-name').textContent   = student.full_name;
  document.getElementById('sel-meta').textContent   = `${student.reg_number} · ${student.department} · Semester ${student.semester}`;
  card.classList.remove('hidden');

  // Hide input
  document.getElementById('student-suggest-input').value = student.full_name;
  document.getElementById('student-suggest-list').innerHTML = '';
  document.getElementById('student-suggest-list').classList.add('hidden');

  // Auto-suggest username (reg_number lowercased)
  suggestedUsername = student.reg_number.toLowerCase();
  document.getElementById('username-suggestion').textContent = `💡 Suggested: "${suggestedUsername}"`;
  document.getElementById('username-suggest-btn').classList.remove('hidden');
  if (!document.getElementById('su-username').value) {
    document.getElementById('su-username').value = suggestedUsername;
  }
}

function applyUsernameSuggestion() {
  document.getElementById('su-username').value = suggestedUsername;
}

function clearSelectedStudent() {
  selectedStudentForLogin = null;
  suggestedUsername = '';
  document.getElementById('selected-student-card').classList.add('hidden');
  document.getElementById('student-suggest-input').value = '';
  document.getElementById('su-username').value = '';
  document.getElementById('username-suggestion').textContent = '';
  document.getElementById('username-suggest-btn').classList.add('hidden');
}

// ─── Password Strength Meter ──────────────────────────────
function checkStrength(pwd) {
  const bar   = document.getElementById('strength-bar');
  const label = document.getElementById('strength-label');
  let score = 0;
  if (pwd.length >= 6)  score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  const levels = [
    { pct: '20%', color: '#ef4444', text: 'Very Weak' },
    { pct: '40%', color: '#f97316', text: 'Weak' },
    { pct: '60%', color: '#f59e0b', text: 'Fair' },
    { pct: '80%', color: '#10b981', text: 'Strong' },
    { pct: '100%',color: '#059669', text: 'Very Strong' },
  ];

  const lvl = levels[score - 1] || { pct: '0%', color: '#e2e8f0', text: '' };
  bar.style.background = `linear-gradient(90deg, ${lvl.color} ${lvl.pct}, #e2e8f0 ${lvl.pct})`;
  label.textContent = lvl.text;
  label.style.color = lvl.color;
}

// ─── Toggle Password Visibility ───────────────────────────
function toggleVis(inputId, btn) {
  const input = document.getElementById(inputId);
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.textContent = isHidden ? '🙈' : '👁️';
}

// ─── Submit Create Login ──────────────────────────────────
async function submitCreateLogin() {
  const errorDiv = document.getElementById('create-error');
  errorDiv.classList.add('hidden');

  const password = document.getElementById('new-password').value;
  const confirm  = document.getElementById('confirm-password').value;

  let username, role;

  if (activeTab === 'student') {
    username = document.getElementById('su-username').value.trim();
    role = 'student';
    if (!username) { showError(errorDiv, 'Please enter a username.'); return; }
  } else {
    username = document.getElementById('au-username').value.trim();
    role = 'admin';
    if (!username) { showError(errorDiv, 'Please enter a username.'); return; }
  }

  if (username.length < 3) { showError(errorDiv, 'Username must be at least 3 characters.'); return; }
  if (!password || password.length < 6) { showError(errorDiv, 'Password must be at least 6 characters.'); return; }
  if (password !== confirm) { showError(errorDiv, 'Passwords do not match.'); return; }

  const result = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, role }),
  });

  if (result && result.ok) {
    showToast(`✅ Login created! Username: "${username}", Role: ${role}`, 'success', 5000);
    closeModal('create-login-modal');
    await loadUsers();
  } else if (result) {
    showError(errorDiv, result.data.message || 'Failed to create login.');
  }
}

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

// ─── Reset Password ───────────────────────────────────────
function openResetPassword(userId, username) {
  resetTargetId = userId;
  document.getElementById('reset-username-label').textContent = username;
  document.getElementById('reset-new-pwd').value = '';
  document.getElementById('reset-error').classList.add('hidden');
  openModal('reset-pwd-modal');
}

async function submitResetPassword() {
  const errorDiv = document.getElementById('reset-error');
  errorDiv.classList.add('hidden');
  const newPwd = document.getElementById('reset-new-pwd').value;

  if (!newPwd || newPwd.length < 6) {
    showError(errorDiv, 'Password must be at least 6 characters.');
    return;
  }

  const result = await apiRequest(`/auth/users/${resetTargetId}/reset-password`, {
    method: 'PUT',
    body: JSON.stringify({ new_password: newPwd }),
  });

  if (result && result.ok) {
    showToast('Password reset successfully!', 'success');
    closeModal('reset-pwd-modal');
  } else if (result) {
    showError(errorDiv, result.data.message || 'Failed to reset password.');
  }
}

// ─── Delete User ──────────────────────────────────────────
async function deleteUser(id, username) {
  confirmAction(`Remove login account for "${username}"? They will no longer be able to log in.`, async () => {
    const result = await apiRequest(`/auth/users/${id}`, { method: 'DELETE' });
    if (result && result.ok) {
      showToast(`Login for "${username}" removed.`, 'success');
      await loadUsers();
    } else if (result) {
      showToast(result.data.message, 'error');
    }
  });
}
