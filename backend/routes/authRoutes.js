const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { login, logout, register, getUsers, deleteUser, resetPassword } = require('../controllers/authController');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.post('/login',
  [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  login
);

router.post('/logout', verifyToken, logout);

router.post('/register',
  verifyToken,
  requireAdmin,
  [
    body('username').trim().notEmpty().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'student']).withMessage('Role must be admin or student'),
  ],
  handleValidationErrors,
  register
);

// User management routes (admin only)
router.get('/users', verifyToken, requireAdmin, getUsers);
router.delete('/users/:id', verifyToken, requireAdmin, deleteUser);
router.put('/users/:id/reset-password',
  verifyToken,
  requireAdmin,
  [body('new_password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')],
  handleValidationErrors,
  resetPassword
);

module.exports = router;

