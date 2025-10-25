const express = require('express');
const router = express.Router();
const gachaController = require('../controllers/gacha.controller');

// 执行扭蛋抽取
router.post('/draw', gachaController.draw);

// 获取抽取历史记录
router.get('/history', gachaController.getDrawHistory);

// 获取当前抽取状态
router.get('/status', gachaController.getDrawStatus);

module.exports = router;