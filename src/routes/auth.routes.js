const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// 微信登录
router.post('/login', authController.login);

module.exports = router;