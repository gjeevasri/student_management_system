const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent
} = require('../controllers/studentController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const studentValidation = [
  body('reg_number').trim().notEmpty().matches(/^[A-Z0-9]+$/).withMessage('Registration number must contain only uppercase letters and numbers'),
  body('full_name').trim().notEmpty().isLength({ min: 2, max: 150 }).withMessage('Full name is required (2-150 chars)'),
  body('date_of_birth').isDate().withMessage('Valid date of birth is required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Gender must be Male, Female, or Other'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
];

router.get('/', verifyToken, getAllStudents);
router.get('/:id', verifyToken, getStudentById);
router.post('/', verifyToken, requireAdmin, studentValidation, handleValidationErrors, createStudent);
router.put('/:id', verifyToken, requireAdmin, studentValidation, handleValidationErrors, updateStudent);
router.delete('/:id', verifyToken, requireAdmin, deleteStudent);

module.exports = router;
