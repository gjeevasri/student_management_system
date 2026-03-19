/* ============================================================
   results.js — Result Entry & Subject Management
   ============================================================ */

let selectedStudent = null;
let allSubjects = [];
let studentResults = [];
let editingResultId = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  renderUserInfo();
  setActiveNav('results');
  await loadSubjects();
  setupStudentSearch();
  setupResultForm();
  setupSubjectModal();

  // Check if student pre-selected via URL param
  const params = new URLSearchParams(window.location.search);
  const sid = params.get('student');
  if (sid) {
    await selectStudentById(sid);
  }
});

async function loadSubjects() {
  const result = await apiRequest(`/results/subjects`);
  if (result && result.ok) {
    allSubjects = result.data.data;
    populateSubjectDropdown(allSubjects, selectedStudent);
    renderSubjectTable(allSubjects);
  }
}

function populateSubjectDropdown(subjects, student = null) {
  const sel = document.getElementById('subject_id');
  sel.innerHTML = '<option value="">-- Select Subject --</option>';
  
  if (student) {
    const currentSem = subjects.filter(s => s.department === student.department && s.semester === student.semester);
    const others = subjects.filter(s => !(s.department === student.department && s.semester === student.semester));

    if (currentSem.length > 0) {
      sel.innerHTML += `<optgroup label="Current Semester (${student.department} Sem ${student.semester})">`;
      currentSem.forEach(s => {
        sel.innerHTML += `<option value="${s.subject_id}" data-max="${s.max_marks}">${s.subject_code} — ${s.subject_name} (Max: ${s.max_marks})</option>`;
      });
      sel.innerHTML += `</optgroup>`;
    }
    
    if (others.length > 0) {
      sel.innerHTML += `<optgroup label="Other Subjects (Backlogs/Electives)">`;
      others.forEach(s => {
        sel.innerHTML += `<option value="${s.subject_id}" data-max="${s.max_marks}">${s.subject_code} — ${s.subject_name} (Max: ${s.max_marks})</option>`;
      });
      sel.innerHTML += `</optgroup>`;
    }
  } else {
    subjects.forEach(s => {
      sel.innerHTML += `<option value="${s.subject_id}" data-max="${s.max_marks}">${s.subject_code} — ${s.subject_name} (Max: ${s.max_marks})</option>`;
    });
  }
}

function setupStudentSearch() {
  const input = document.getElementById('student-search');
  const resultsDiv = document.getElementById('student-search-results');

  input.addEventListener('input', debounce(async () => {
    const term = input.value.trim();
    if (term.length < 2) { resultsDiv.innerHTML = ''; resultsDiv.classList.add('hidden'); return; }

    const result = await apiRequest(`/students?search=${encodeURIComponent(term)}&limit=8`);
    if (!result || !result.ok) return;

    const students = result.data.data;
    if (!students.length) {
      resultsDiv.innerHTML = '<div style="padding:12px;color:var(--text-muted);font-size:14px;">No students found</div>';
    } else {
      resultsDiv.innerHTML = students.map(s => `
        <div class="search-result-item" onclick="selectStudent(${s.student_id})" style="padding:12px 16px;cursor:pointer;transition:background 0.15s;border-bottom:1px solid #f1f5f9;" onmouseover="this.style.background='#eff6ff'" onmouseout="this.style.background=''">
          <div style="font-weight:600;font-size:14px;">${s.full_name}</div>
          <div style="font-size:12px;color:var(--text-muted);">${s.reg_number} · ${s.department} · Sem ${s.semester}</div>
        </div>
      `).join('');
    }
    resultsDiv.classList.remove('hidden');
  }));

  document.addEventListener('click', e => {
    if (!e.target.closest('#student-search-wrapper')) {
      resultsDiv.innerHTML = '';
      resultsDiv.classList.add('hidden');
    }
  });
}

async function selectStudentById(id) {
  const result = await apiRequest(`/students/${id}`);
  if (result && result.ok) {
    renderSelectedStudent(result.data.data);
  }
}

async function selectStudent(id) {
  const result = await apiRequest(`/students/${id}`);
  if (!result || !result.ok) return;
  renderSelectedStudent(result.data.data);
  document.getElementById('student-search-results').innerHTML = '';
  document.getElementById('student-search-results').classList.add('hidden');
  document.getElementById('student-search').value = result.data.data.full_name;
}

async function renderSelectedStudent(student) {
  selectedStudent = student;
  document.getElementById('student-profile').classList.remove('hidden');
  document.getElementById('result-form-section').classList.remove('hidden');
  document.getElementById('results-section').classList.remove('hidden');

  document.getElementById('profile-name').textContent   = student.full_name;
  document.getElementById('profile-reg').textContent    = student.reg_number;
  document.getElementById('profile-dept').textContent   = student.department;
  document.getElementById('profile-sem').textContent    = `Semester ${student.semester}`;
  document.getElementById('profile-email').textContent  = student.email;
  document.getElementById('profile-avatar').textContent = student.full_name.charAt(0);

  // Populate dropdown with all subjects, prioritizing student's current semester
  populateSubjectDropdown(allSubjects, student);
  await loadResults(student.student_id);
}

async function loadResults(studentId) {
  const year = document.getElementById('filter-year').value;
  const query = year ? `?academic_year=${year}` : '';
  const result = await apiRequest(`/results/${studentId}${query}`);
  if (!result || !result.ok) return;
  studentResults = result.data.data;
  renderResultsTable(studentResults);
}

function renderResultsTable(results) {
  const tbody = document.getElementById('results-tbody');
  if (!results.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state" style="padding:32px;"><div class="empty-icon">📊</div><p>No results found for this student.</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = results.map((r, i) => {
    const pct = ((parseFloat(r.marks_obtained) / parseInt(r.max_marks)) * 100).toFixed(1);
    const pass = parseFloat(r.marks_obtained) >= 0.4 * parseInt(r.max_marks);
    return `
      <tr style="animation-delay:${i * 40}ms">
        <td><code style="font-size:12px;background:#f1f5f9;padding:2px 8px;border-radius:6px;">${r.subject_code}</code></td>
        <td>${r.subject_name}</td>
        <td><span class="badge badge-blue">${r.exam_type}</span></td>
        <td><strong>${r.marks_obtained}</strong> / ${r.max_marks}</td>
        <td>${pct}%</td>
        <td>${pass ? '<span class="badge badge-green">PASS</span>' : '<span class="badge badge-red">FAIL</span>'}</td>
        <td>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-warning btn-sm btn-icon" onclick="openEditResult(${r.result_id})">✏️</button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="deleteResult(${r.result_id})">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function setupResultForm() {
  document.getElementById('subject_id').addEventListener('change', function () {
    const opt = this.options[this.selectedIndex];
    const max = opt.dataset.max;
    document.getElementById('max-marks-display').textContent = max ? `Max: ${max} marks` : '';
    document.getElementById('marks_obtained').max = max || 100;
  });

  document.getElementById('filter-year').addEventListener('change', () => {
    if (selectedStudent) loadResults(selectedStudent.student_id);
  });

  document.getElementById('result-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedStudent) { showToast('Please select a student first.', 'warning'); return; }

    const data = {
      student_id:     selectedStudent.student_id,
      subject_id:     parseInt(document.getElementById('subject_id').value),
      exam_type:      document.getElementById('exam_type').value,
      marks_obtained: parseFloat(document.getElementById('marks_obtained').value),
      exam_date:      document.getElementById('exam_date').value || null,
      academic_year:  document.getElementById('academic_year').value,
    };

    if (!data.subject_id || !data.exam_type || isNaN(data.marks_obtained) || !data.academic_year) {
      showToast('Please fill all required fields.', 'error');
      return;
    }

    let result;
    if (editingResultId) {
      result = await apiRequest(`/results/${editingResultId}`, { method: 'PUT', body: JSON.stringify(data) });
    } else {
      result = await apiRequest('/results', { method: 'POST', body: JSON.stringify(data) });
    }

    if (result && result.ok) {
      showToast(editingResultId ? 'Result updated!' : 'Result added!', 'success');
      document.getElementById('result-form').reset();
      editingResultId = null;
      document.getElementById('submit-result-btn').textContent = '➕ Add Result';
      document.getElementById('max-marks-display').textContent = '';
      await loadResults(selectedStudent.student_id);
    } else if (result) {
      showToast(result.data.message || 'Save failed.', 'error');
    }
  });
}

async function openEditResult(id) {
  const r = studentResults.find(x => x.result_id === id);
  if (!r) return;
  editingResultId = id;
  document.getElementById('subject_id').value      = r.subject_id;
  document.getElementById('exam_type').value       = r.exam_type;
  document.getElementById('marks_obtained').value  = r.marks_obtained;
  document.getElementById('exam_date').value       = r.exam_date ? r.exam_date.split('T')[0] : '';
  document.getElementById('academic_year').value   = r.academic_year;
  document.getElementById('max-marks-display').textContent = `Max: ${r.max_marks} marks`;
  document.getElementById('submit-result-btn').textContent = '💾 Update Result';
  document.getElementById('result-form').scrollIntoView({ behavior: 'smooth' });
}

async function deleteResult(id) {
  confirmAction('Delete this result entry?', async () => {
    const result = await apiRequest(`/results/${id}`, { method: 'DELETE' });
    if (result && result.ok) {
      showToast('Result deleted.', 'success');
      await loadResults(selectedStudent.student_id);
    } else if (result) {
      showToast(result.data.message, 'error');
    }
  });
}

function setupSubjectModal() {
  document.getElementById('add-subject-btn').addEventListener('click', () => {
    openModal('subject-modal');
  });

  document.getElementById('subject-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      subject_code: document.getElementById('sub_code').value.trim().toUpperCase(),
      subject_name: document.getElementById('sub_name').value.trim(),
      department:   document.getElementById('sub_dept').value,
      semester:     parseInt(document.getElementById('sub_sem').value),
      max_marks:    parseInt(document.getElementById('sub_max').value) || 100,
    };

    const result = await apiRequest('/results/subjects', { method: 'POST', body: JSON.stringify(data) });
    if (result && result.ok) {
      showToast('Subject added!', 'success');
      closeModal('subject-modal');
      document.getElementById('subject-form').reset();
      await loadSubjects();
    } else if (result) {
      showToast(result.data.message || 'Failed to add subject.', 'error');
    }
  });
}

function renderSubjectTable(subjects) {
  const tbody = document.getElementById('subjects-tbody');
  if (!subjects || !tbody) return;
  if (!subjects.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-muted);">No subjects added yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = subjects.map(s => `
    <tr>
      <td><code style="font-size:12px;background:#f1f5f9;padding:2px 8px;border-radius:6px;">${s.subject_code}</code></td>
      <td>${s.subject_name}</td>
      <td>${s.department}</td>
      <td><span class="badge badge-cyan">Sem ${s.semester}</span></td>
      <td>${s.max_marks}</td>
      <td><button class="btn btn-danger btn-sm btn-icon" onclick="deleteSubject(${s.subject_id})">🗑️</button></td>
    </tr>
  `).join('');
}

async function deleteSubject(id) {
  confirmAction('Delete this subject? Existing results will be removed too.', async () => {
    const result = await apiRequest(`/results/subjects/${id}`, { method: 'DELETE' });
    if (result && result.ok) {
      showToast('Subject deleted.', 'success');
      await loadSubjects();
    } else if (result) {
      showToast(result.data.message, 'error');
    }
  });
}
