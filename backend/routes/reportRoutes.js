const express = require('express');
const router = express.Router();
const { getMarksheet, getTopper, getSummary } = require('../controllers/reportController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/marksheet/:studentId', verifyToken, getMarksheet);
router.get('/topper/:department/:semester', verifyToken, getTopper);
router.get('/summary', verifyToken, getSummary);

module.exports = router;
