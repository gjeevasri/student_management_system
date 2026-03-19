/* ============================================================
   report.js — Marksheet & Reports Page
   ============================================================ */

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  renderUserInfo();
  setActiveNav('reports');
  setupMarksheetSearch();
  setupTopperSearch();
});

// ─── Marksheet ────────────────────────────────────────────
function setupMarksheetSearch() {
  document.getElementById('marksheet-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const regNumber = document.getElementById('report-reg').value.trim().toUpperCase();
    const year = document.getElementById('report-year').value.trim();
    const examType = document.getElementById('report-exam-type').value;

    if (!regNumber) { showToast('Please enter a registration number.', 'warning'); return; }

    // Find student (accepts reg_number OR name)
    const stuResult = await apiRequest(`/students?search=${encodeURIComponent(regNumber)}&limit=1`);
    if (!stuResult || !stuResult.ok || !stuResult.data.data.length) {
      showToast('Student not found. Please verify the name or registration number.', 'error');
      return;
    }

    const student = stuResult.data.data[0];

    const query = new URLSearchParams({ exam_type: examType });
    if (year) query.set('year', year);

    const result = await apiRequest(`/reports/marksheet/${student.student_id}?${query}`);
    if (!result || !result.ok) {
      showToast(result?.data?.message || 'Failed to load marksheet.', 'error');
      return;
    }

    renderMarksheet(result.data);
  });
}

function renderMarksheet(data) {
  const { student, results, overall } = data;
  const container = document.getElementById('marksheet-container');

  if (!results.length) {
    container.innerHTML = `
      <div class="empty-state" style="padding:64px;">
        <div class="empty-icon">📋</div>
        <p>No results found for this student and academic year.</p>
      </div>`;
    container.classList.remove('hidden');
    document.getElementById('marksheet-actions').classList.add('hidden');
    return;
  }

  const rowsHtml = results.map(r => `
    <tr>
      <td><code style="font-size:12px;background:#f8fafc;padding:2px 8px;border-radius:6px;">${r.subject_code}</code></td>
      <td>${r.subject_name}</td>
      <td style="text-align:center;">${r.max_marks}</td>
      <td style="text-align:center;font-weight:700;">${r.marks_obtained}</td>
      <td style="text-align:center;">${r.percentage}%</td>
      <td style="text-align:center;">${gradeBadge(r.grade)}</td>
      <td style="text-align:center;">${r.pass ? '<span class="badge badge-green">PASS</span>' : '<span class="badge badge-red">FAIL</span>'}</td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="marksheet" id="printable-marksheet">
      <div class="marksheet-header">
        <div style="font-size:36px;margin-bottom:8px;">🎓</div>
        <h1>JeevaTrack Institute of Technology</h1>
        <p>Result Marksheet — ${overall.examType} Examination</p>
        <p>Academic Year: <strong>${overall.academicYear}</strong></p>
      </div>

      <div class="marksheet-info">
        <div class="info-row">
          <span class="info-label">Student Name</span>
          <span class="info-value">${student.full_name}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Registration No.</span>
          <span class="info-value">${student.reg_number}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Department</span>
          <span class="info-value">${student.department}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Semester</span>
          <span class="info-value">Semester ${student.semester}</span>
        </div>
      </div>

      <div class="table-wrapper" style="border-radius:0;border:none;border-top:1px solid var(--border);">
        <table class="data-table">
          <thead>
            <tr>
              <th>Subject Code</th>
              <th>Subject Name</th>
              <th style="text-align:center;">Max Marks</th>
              <th style="text-align:center;">Obtained</th>
              <th style="text-align:center;">Percentage</th>
              <th style="text-align:center;">Grade</th>
              <th style="text-align:center;">Status</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
          <tfoot style="background:#f8fafc;font-weight:700;">
            <tr>
              <td colspan="2" style="padding:14px 16px;font-family:'Plus Jakarta Sans',sans-serif;">TOTAL</td>
              <td style="text-align:center;padding:14px 16px;">${overall.totalMax}</td>
              <td style="text-align:center;padding:14px 16px;">${overall.totalObtained}</td>
              <td style="text-align:center;padding:14px 16px;">${overall.percentage}%</td>
              <td style="text-align:center;padding:14px 16px;">${gradeBadge(overall.grade)}</td>
              <td style="text-align:center;padding:14px 16px;">—</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="marksheet-result">
        <div style="font-size:14px;color:var(--text-muted);margin-bottom:8px;">Overall Result</div>
        <div class="result-pass ${overall.overallPass ? 'pass' : 'fail'}">
          ${overall.overallPass ? '✅ PASS' : '❌ FAIL'}
        </div>
        <div style="margin-top:12px;font-size:14px;color:var(--text-muted);">
          Percentage: <strong>${overall.percentage}%</strong> &nbsp;|&nbsp;
          Grade: <strong>${overall.grade}</strong> (${overall.description})
        </div>
        <div style="margin-top:32px;display:flex;justify-content:space-between;padding:0 32px;font-size:13px;color:var(--text-muted);">
          <div>Date: ${new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })}</div>
          <div>Controller of Examinations</div>
          <div>Principal</div>
        </div>
      </div>
    </div>
  `;
  container.classList.remove('hidden');
  document.getElementById('marksheet-actions').classList.remove('hidden');
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── Topper Section ───────────────────────────────────────
function setupTopperSearch() {
  document.getElementById('topper-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dept = document.getElementById('topper-dept').value;
    const sem  = document.getElementById('topper-sem').value;
    const year = document.getElementById('topper-year').value.trim();
    const examType = document.getElementById('topper-exam-type').value;

    if (!dept || !sem) { showToast('Please select department and semester.', 'warning'); return; }

    const query = new URLSearchParams({ exam_type: examType });
    if (year) query.set('year', year);

    const result = await apiRequest(`/reports/topper/${encodeURIComponent(dept)}/${sem}?${query}`);
    if (!result || !result.ok) { showToast('Failed to load toppers.', 'error'); return; }

    renderToppers(result.data.data);
  });
}

function renderToppers(toppers) {
  const container = document.getElementById('topper-container');
  if (!toppers.length) {
    container.innerHTML = `<div class="empty-state" style="padding:40px;"><div class="empty-icon">🏆</div><p>No results found for this filter.</p></div>`;
    container.classList.remove('hidden');
    return;
  }

  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
  container.innerHTML = `
    <div class="card" style="margin-top:24px;">
      <h3 style="margin:0 0 20px;font-size:18px;">🏆 Top Performers</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr>
            <th>Rank</th><th>Student</th><th>Reg. No.</th>
            <th>Total</th><th>Percentage</th><th>Grade</th>
          </tr></thead>
          <tbody>
            ${toppers.map((t, i) => `
              <tr>
                <td style="font-size:20px;">${medals[i] || `#${t.rank}`}</td>
                <td><strong>${t.full_name}</strong></td>
                <td><span class="badge badge-blue">${t.reg_number}</span></td>
                <td>${t.total_obtained} / ${t.total_max}</td>
                <td><strong>${t.percentage}%</strong></td>
                <td>${gradeBadge(t.grade)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  container.classList.remove('hidden');
}

// ─── Print & PDF ──────────────────────────────────────────
function printMarksheet() {
  window.print();
}

function downloadPDF() {
  const element = document.getElementById('printable-marksheet');
  if (!element) { showToast('Generate a marksheet first.', 'warning'); return; }

  const opt = {
    margin:       0.5,
    filename:     'marksheet.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true },
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
  };

  showToast('Generating PDF...', 'info');
  html2pdf().set(opt).from(element).save()
    .then(() => showToast('PDF downloaded!', 'success'))
    .catch(() => showToast('PDF generation failed.', 'error'));
}
