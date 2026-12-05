const express = require('express');
const controller = require('../controllers/auth');
const { authenticateToken } = require('../../../middleware/auth');

const router = express.Router();
router.post('/login', controller.login);
router.get('/me', authenticateToken, controller.me);

module.exports = router;
