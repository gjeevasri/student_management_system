/* ============================================================
   students.js — Student Management Page
   ============================================================ */

let allStudents = [];
let editingId = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  renderUserInfo();
  setActiveNav('students');
  await loadStudents();
  setupSearch();
  setupFilters();
  setupModal();
});

async function loadStudents(params = {}) {
  const query = new URLSearchParams(params).toString();
  const result = await apiRequest(`/students${query ? '?' + query : ''}`);
  if (!result || !result.ok) return;

  allStudents = result.data.data;
  renderTable(allStudents);
  document.getElementById('student-count').textContent = result.data.total || allStudents.length;
}

function renderTable(students) {
  const tbody = document.getElementById('students-tbody');
  if (!students.length) {
    tbody.innerHTML = `
      <tr><td colspan="8">
        <div class="empty-state">
          <div class="empty-icon">👨‍🎓</div>
          <p>No students found. Add your first student!</p>
        </div>
      </td></tr>`;
    return;
  }
  tbody.innerHTML = students.map((s, i) => `
    <tr style="animation-delay:${i * 40}ms">
      <td><span class="badge badge-blue">${s.reg_number}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#1e40af,#06b6d4);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:14px;flex-shrink:0;">${s.full_name.charAt(0)}</div>
          <div>
            <div style="font-weight:600;">${s.full_name}</div>
            <div style="font-size:12px;color:var(--text-muted);">${s.email}</div>
          </div>
        </div>
      </td>
      <td>${s.department}</td>
      <td><span class="badge badge-cyan">Sem ${s.semester}</span></td>
      <td><span class="badge ${s.gender==='Male'?'badge-blue':s.gender==='Female'?'badge-purple':'badge-gray'}">${s.gender}</span></td>
      <td>${s.phone || '—'}</td>
      <td>${formatDate(s.created_at)}</td>
      <td>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-warning btn-sm btn-icon" title="Edit" onclick="openEditStudent(${s.student_id})">✏️</button>
          <button class="btn btn-danger btn-sm btn-icon" title="Delete" onclick="deleteStudent(${s.student_id},'${s.full_name}')">🗑️</button>
          <a href="results.html?student=${s.student_id}" class="btn btn-accent btn-sm btn-icon" title="View Results">📊</a>
          <button class="btn btn-sm btn-icon" title="Create/Manage Login"
            style="background:linear-gradient(135deg,#7c3aed,#a78bfa);color:white;"
            onclick="goToCreateLogin(${s.student_id},'${s.full_name.replace(/'/g, "&#39;")}','${s.reg_number}','${s.department}',${s.semester})">🔑</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function setupSearch() {
  const input = document.getElementById('search-input');
  input.addEventListener('input', debounce(() => {
    const search = input.value.trim();
    const dept = document.getElementById('filter-dept').value;
    const sem = document.getElementById('filter-sem').value;
    loadStudents({ search, department: dept, semester: sem });
  }));
}

function setupFilters() {
  ['filter-dept', 'filter-sem'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      const search = document.getElementById('search-input').value.trim();
      const dept = document.getElementById('filter-dept').value;
      const sem = document.getElementById('filter-sem').value;
      loadStudents({ search, department: dept, semester: sem });
    });
  });
}

function setupModal() {
  document.getElementById('add-student-btn').addEventListener('click', () => {
    editingId = null;
    document.getElementById('modal-title').textContent = 'Add New Student';
    document.getElementById('student-form').reset();
    openModal('student-modal');
  });

  document.getElementById('student-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = getFormData();
    if (!validateForm(data)) return;

    const method = editingId ? 'PUT' : 'POST';
    const endpoint = editingId ? `/students/${editingId}` : '/students';
    const result = await apiRequest(endpoint, { method, body: JSON.stringify(data) });

    if (result && result.ok) {
      showToast(editingId ? 'Student updated!' : 'Student added!', 'success');
      closeModal('student-modal');
      await loadStudents();
    } else if (result) {
      showToast(result.data.message || 'Failed to save student.', 'error');
    }
  });
}

async function openEditStudent(id) {
  const result = await apiRequest(`/students/${id}`);
  if (!result || !result.ok) return;
  editingId = id;
  const s = result.data.data;
  document.getElementById('modal-title').textContent = 'Edit Student';
  document.getElementById('reg_number').value   = s.reg_number;
  document.getElementById('full_name').value     = s.full_name;
  document.getElementById('date_of_birth').value = s.date_of_birth.split('T')[0];
  document.getElementById('gender').value        = s.gender;
  document.getElementById('email').value         = s.email;
  document.getElementById('phone').value         = s.phone || '';
  document.getElementById('department').value    = s.department;
  document.getElementById('semester').value      = s.semester;
  document.getElementById('address').value       = s.address || '';
  openModal('student-modal');
}

async function deleteStudent(id, name) {
  confirmAction(`Delete student "${name}"? This will also delete all their results.`, async () => {
    const result = await apiRequest(`/students/${id}`, { method: 'DELETE' });
    if (result && result.ok) {
      showToast('Student deleted successfully.', 'success');
      await loadStudents();
    } else if (result) {
      showToast(result.data.message, 'error');
    }
  });
}

function getFormData() {
  return {
    reg_number:    document.getElementById('reg_number').value.trim().toUpperCase(),
    full_name:     document.getElementById('full_name').value.trim(),
    date_of_birth: document.getElementById('date_of_birth').value,
    gender:        document.getElementById('gender').value,
    email:         document.getElementById('email').value.trim(),
    phone:         document.getElementById('phone').value.trim(),
    department:    document.getElementById('department').value,
    semester:      parseInt(document.getElementById('semester').value),
    address:       document.getElementById('address').value.trim(),
  };
}

function validateForm(data) {
  const errors = [];
  if (!data.reg_number) errors.push('Registration number is required');
  if (!/^[A-Z0-9]+$/.test(data.reg_number)) errors.push('Reg number: uppercase letters and numbers only');
  if (!data.full_name || data.full_name.length < 2) errors.push('Full name must be at least 2 characters');
  if (!data.date_of_birth) errors.push('Date of birth is required');
  if (!data.email || !data.email.includes('@')) errors.push('Valid email is required');
  if (!data.department) errors.push('Department is required');
  if (data.semester < 1 || data.semester > 8) errors.push('Semester must be 1-8');

  if (errors.length) {
    showToast(errors[0], 'error');
    return false;
  }
  return true;
}

/**
 * Navigate to Users page with this student pre-selected
 * so the admin can immediately create a login for them.
 */
function goToCreateLogin(studentId, fullName, regNumber, department, semester) {
  sessionStorage.setItem('prefill_student', JSON.stringify({
    student_id: studentId,
    full_name:  fullName,
    reg_number: regNumber,
    department: department,
    semester:   semester,
  }));
  window.location.href = 'users.html';
}
