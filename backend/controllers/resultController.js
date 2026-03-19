const pool = require('../config/db');

/**
 * GET /api/results/:studentId
 * Optionally filter by academic_year, exam_type
 */
const getResultsByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academic_year, exam_type } = req.query;

    let query = `
      SELECT r.*, s.subject_code, s.subject_name, s.max_marks, s.department, s.semester
      FROM results r
      JOIN subjects s ON r.subject_id = s.subject_id
      WHERE r.student_id = ?
    `;
    const params = [studentId];

    if (academic_year) { query += ' AND r.academic_year = ?'; params.push(academic_year); }
    if (exam_type) { query += ' AND r.exam_type = ?'; params.push(exam_type); }
    query += ' ORDER BY s.subject_code';

    const [results] = await pool.query(query, params);
    return res.json({ success: true, data: results });
  } catch (err) {
    console.error('getResultsByStudent error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * POST /api/results
 */
const createResult = async (req, res) => {
  try {
    const { student_id, subject_id, exam_type, marks_obtained, exam_date, academic_year } = req.body;

    // Validate marks against max_marks
    const [[subject]] = await pool.query('SELECT max_marks FROM subjects WHERE subject_id = ?', [subject_id]);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found.' });
    }
    if (parseFloat(marks_obtained) > subject.max_marks) {
      return res.status(400).json({
        success: false,
        message: `Marks cannot exceed max marks (${subject.max_marks}).`
      });
    }

    const [result] = await pool.query(
      `INSERT INTO results (student_id, subject_id, exam_type, marks_obtained, exam_date, academic_year)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [student_id, subject_id, exam_type, marks_obtained, exam_date || null, academic_year]
    );

    return res.status(201).json({ success: true, message: 'Result added successfully.', resultId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Result already exists for this student/subject/exam type/year.' });
    }
    console.error('createResult error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * PUT /api/results/:resultId
 */
const updateResult = async (req, res) => {
  try {
    const { marks_obtained, exam_date, academic_year, exam_type } = req.body;

    const [[existing]] = await pool.query(
      'SELECT r.*, s.max_marks FROM results r JOIN subjects s ON r.subject_id = s.subject_id WHERE r.result_id = ?',
      [req.params.resultId]
    );
    if (!existing) return res.status(404).json({ success: false, message: 'Result not found.' });

    if (parseFloat(marks_obtained) > existing.max_marks) {
      return res.status(400).json({ success: false, message: `Marks cannot exceed max marks (${existing.max_marks}).` });
    }

    const [result] = await pool.query(
      `UPDATE results SET marks_obtained=?, exam_date=?, academic_year=?, exam_type=? WHERE result_id=?`,
      [marks_obtained, exam_date || null, academic_year, exam_type, req.params.resultId]
    );

    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Result not found.' });
    return res.json({ success: true, message: 'Result updated successfully.' });
  } catch (err) {
    console.error('updateResult error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * DELETE /api/results/:resultId
 */
const deleteResult = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM results WHERE result_id = ?', [req.params.resultId]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Result not found.' });
    return res.json({ success: true, message: 'Result deleted successfully.' });
  } catch (err) {
    console.error('deleteResult error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Subject CRUD
const getAllSubjects = async (req, res) => {
  try {
    const { department, semester } = req.query;
    let query = 'SELECT * FROM subjects WHERE 1=1';
    const params = [];
    if (department) { query += ' AND department = ?'; params.push(department); }
    if (semester) { query += ' AND semester = ?'; params.push(parseInt(semester)); }
    query += ' ORDER BY department, semester, subject_code';
    const [rows] = await pool.query(query, params);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('getAllSubjects error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const createSubject = async (req, res) => {
  try {
    const { subject_code, subject_name, department, semester, max_marks } = req.body;
    const [result] = await pool.query(
      'INSERT INTO subjects (subject_code, subject_name, department, semester, max_marks) VALUES (?, ?, ?, ?, ?)',
      [subject_code, subject_name, department, parseInt(semester), parseInt(max_marks) || 100]
    );
    return res.status(201).json({ success: true, message: 'Subject added successfully.', subjectId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Subject code already exists.' });
    }
    console.error('createSubject error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM subjects WHERE subject_id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Subject not found.' });
    return res.json({ success: true, message: 'Subject deleted successfully.' });
  } catch (err) {
    console.error('deleteSubject error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getResultsByStudent, createResult, updateResult, deleteResult,
  getAllSubjects, createSubject, deleteSubject
};
