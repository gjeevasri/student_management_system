const pool = require('../config/db');

/**
 * GET /api/students
 * Supports: search (name/reg_number), department, semester filters
 */
const getAllStudents = async (req, res) => {
  try {
    const { search, department, semester, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (full_name LIKE ? OR reg_number LIKE ? OR email LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }
    if (department) {
      query += ' AND department = ?';
      params.push(department);
    }
    if (semester) {
      query += ' AND semester = ?';
      params.push(parseInt(semester));
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [students] = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM students WHERE 1=1';
    const countParams = [];
    if (search) {
      countQuery += ' AND (full_name LIKE ? OR reg_number LIKE ? OR email LIKE ?)';
      const term = `%${search}%`;
      countParams.push(term, term, term);
    }
    if (department) { countQuery += ' AND department = ?'; countParams.push(department); }
    if (semester) { countQuery += ' AND semester = ?'; countParams.push(parseInt(semester)); }

    const [[{ total }]] = await pool.query(countQuery, countParams);

    return res.json({ success: true, data: students, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error('getAllStudents error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * GET /api/students/:id
 */
const getStudentById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM students WHERE student_id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('getStudentById error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * POST /api/students
 */
const createStudent = async (req, res) => {
  try {
    const {
      reg_number, full_name, date_of_birth, gender, email,
      phone, department, semester, address, photo_url
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO students 
        (reg_number, full_name, date_of_birth, gender, email, phone, department, semester, address, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reg_number, full_name, date_of_birth, gender, email, phone, department, parseInt(semester), address, photo_url || null]
    );

    return res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      studentId: result.insertId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Registration number already exists.' });
    }
    console.error('createStudent error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * PUT /api/students/:id
 */
const updateStudent = async (req, res) => {
  try {
    const {
      reg_number, full_name, date_of_birth, gender, email,
      phone, department, semester, address, photo_url
    } = req.body;

    const [result] = await pool.query(
      `UPDATE students SET
        reg_number=?, full_name=?, date_of_birth=?, gender=?, email=?,
        phone=?, department=?, semester=?, address=?, photo_url=?
       WHERE student_id=?`,
      [reg_number, full_name, date_of_birth, gender, email, phone, department, parseInt(semester), address, photo_url || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    return res.json({ success: true, message: 'Student updated successfully.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Registration number already exists.' });
    }
    console.error('updateStudent error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * DELETE /api/students/:id
 */
const deleteStudent = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM students WHERE student_id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    return res.json({ success: true, message: 'Student deleted successfully.' });
  } catch (err) {
    console.error('deleteStudent error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent };
