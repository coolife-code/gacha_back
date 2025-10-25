const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendation.controller');

// 个性化推荐
router.get('/personalized', recommendationController.getPersonalizedRecommendations);

// 热门推荐
router.get('/popular', recommendationController.getPopularRecommendations);

// 相关推荐
router.get('/related/:urlId', recommendationController.getRelatedRecommendations);

// 用户偏好分析
router.get('/preferences', recommendationController.getUserPreferences);

module.exports = router;