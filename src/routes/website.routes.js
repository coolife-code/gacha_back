const express = require('express');
const router = express.Router();
const websiteController = require('../controllers/website.controller');

// 获取网址详情
router.get('/:urlId', websiteController.getWebsiteInfo);

// 获取相关推荐
router.get('/:urlId/recommendations', websiteController.getRecommendations);

module.exports = router;