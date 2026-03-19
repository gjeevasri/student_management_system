const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getResultsByStudent, createResult, updateResult, deleteResult,
  getAllSubjects, createSubject, deleteSubject
} = require('../controllers/resultController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

// Subject routes
router.get('/subjects', verifyToken, getAllSubjects);
router.post('/subjects', verifyToken, requireAdmin, [
  body('subject_code').trim().notEmpty().withMessage('Subject code is required'),
  body('subject_name').trim().notEmpty().withMessage('Subject name is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be 1-8'),
  body('max_marks').optional().isInt({ min: 1 }).withMessage('Max marks must be positive'),
], handleValidationErrors, createSubject);
router.delete('/subjects/:id', verifyToken, requireAdmin, deleteSubject);

// Result routes
router.get('/:studentId', verifyToken, getResultsByStudent);
router.post('/', verifyToken, requireAdmin, [
  body('student_id').isInt({ min: 1 }).withMessage('Valid student ID required'),
  body('subject_id').isInt({ min: 1 }).withMessage('Valid subject ID required'),
  body('exam_type').isIn(['Internal', 'External', 'Final']).withMessage('Exam type must be Internal, External, or Final'),
  body('marks_obtained').isFloat({ min: 0 }).withMessage('Marks must be a non-negative number'),
  body('academic_year').trim().notEmpty().matches(/^\d{4}-\d{2,4}$/).withMessage('Academic year format: YYYY-YY or YYYY-YYYY'),
], handleValidationErrors, createResult);
router.put('/:resultId', verifyToken, requireAdmin, [
  body('marks_obtained').isFloat({ min: 0 }).withMessage('Marks must be a non-negative number'),
  body('academic_year').trim().notEmpty().matches(/^\d{4}-\d{2,4}$/).withMessage('Academic year format: YYYY-YY or YYYY-YYYY'),
], handleValidationErrors, updateResult);
router.delete('/:resultId', verifyToken, requireAdmin, deleteResult);

module.exports = router;
