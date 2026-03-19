const pool = require('../config/db');
const { calculateGrade, isPass, calculateOverallResult } = require('../utils/gradeCalculator');

/**
 * GET /api/reports/marksheet/:studentId?year=2024-25&exam_type=Final
 */
const getMarksheet = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { year, exam_type = 'Final' } = req.query;

    // Get student info
    const [[student]] = await pool.query('SELECT * FROM students WHERE student_id = ?', [studentId]);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

    // Get results with subject info
    let query = `
      SELECT r.result_id, r.marks_obtained, r.exam_type, r.exam_date, r.academic_year,
             s.subject_id, s.subject_code, s.subject_name, s.max_marks
      FROM results r
      JOIN subjects s ON r.subject_id = s.subject_id
      WHERE r.student_id = ? AND r.exam_type = ?
    `;
    const params = [studentId, exam_type];

    if (year) { query += ' AND r.academic_year = ?'; params.push(year); }
    query += ' ORDER BY s.subject_code';

    const [results] = await pool.query(query, params);

    // Enrich results with grade info
    const enrichedResults = results.map(r => {
      const pct = parseFloat(r.marks_obtained) / parseInt(r.max_marks) * 100;
      const gradeInfo = calculateGrade(pct);
      return {
        ...r,
        percentage: parseFloat(pct.toFixed(2)),
        ...gradeInfo,
        pass: isPass(parseFloat(r.marks_obtained), parseInt(r.max_marks)),
      };
    });

    const overall = calculateOverallResult(results);

    return res.json({
      success: true,
      student,
      results: enrichedResults,
      overall: {
        ...overall,
        resultStatus: overall.overallPass ? 'PASS' : 'FAIL',
        academicYear: year || 'All Years',
        examType: exam_type,
      },
    });
  } catch (err) {
    console.error('getMarksheet error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * GET /api/reports/topper/:department/:semester?year=2024-25
 */
const getTopper = async (req, res) => {
  try {
    const { department, semester } = req.params;
    const { year, exam_type = 'Final' } = req.query;

    let query = `
      SELECT st.student_id, st.reg_number, st.full_name, st.department, st.semester,
             SUM(r.marks_obtained) as total_obtained,
             SUM(s.max_marks) as total_max,
             ROUND(SUM(r.marks_obtained) / SUM(s.max_marks) * 100, 2) as percentage
      FROM students st
      JOIN results r ON st.student_id = r.student_id
      JOIN subjects s ON r.subject_id = s.subject_id
      WHERE st.department = ? AND st.semester = ? AND r.exam_type = ?
    `;
    const params = [department, parseInt(semester), exam_type];

    if (year) { query += ' AND r.academic_year = ?'; params.push(year); }
    query += ' GROUP BY st.student_id ORDER BY percentage DESC LIMIT 5';

    const [toppers] = await pool.query(query, params);

    const enriched = toppers.map((t, i) => ({
      ...t,
      rank: i + 1,
      ...calculateGrade(t.percentage),
    }));

    return res.json({ success: true, data: enriched });
  } catch (err) {
    console.error('getTopper error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * GET /api/reports/summary
 * Dashboard statistics
 */
const getSummary = async (req, res) => {
  try {
    const [[{ totalStudents }]] = await pool.query('SELECT COUNT(*) as totalStudents FROM students');
    const [[{ totalSubjects }]] = await pool.query('SELECT COUNT(*) as totalSubjects FROM subjects');
    const [[{ totalResults }]] = await pool.query('SELECT COUNT(*) as totalResults FROM results');

    // Pass rate calculation
    const [allResults] = await pool.query(`
      SELECT r.marks_obtained, s.max_marks
      FROM results r JOIN subjects s ON r.subject_id = s.subject_id
    `);

    const passed = allResults.filter(r => isPass(parseFloat(r.marks_obtained), parseInt(r.max_marks)));
    const passRate = allResults.length > 0
      ? parseFloat(((passed.length / allResults.length) * 100).toFixed(1))
      : 0;

    // Department-wise student count
    const [deptCounts] = await pool.query(
      'SELECT department, COUNT(*) as count FROM students GROUP BY department ORDER BY count DESC'
    );

    // Recent 5 students
    const [recentStudents] = await pool.query(
      'SELECT student_id, reg_number, full_name, department, semester, created_at FROM students ORDER BY created_at DESC LIMIT 5'
    );

    return res.json({
      success: true,
      data: {
        totalStudents,
        totalSubjects,
        totalResults,
        passRate,
        departmentStats: deptCounts,
        recentStudents,
      },
    });
  } catch (err) {
    console.error('getSummary error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getMarksheet, getTopper, getSummary };
