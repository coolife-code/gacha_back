const express = require('express');
const router = express.Router();
const socialController = require('../controllers/social.controller');

// 获取动态流
router.get('/feed', socialController.getFeed);

// 获取关注列表
router.get('/following', socialController.getFollowing);

// 获取粉丝列表
router.get('/followers', socialController.getFollowers);

// 关注用户
router.post('/follow/:targetUserId', socialController.followUser);

// 取消关注
router.delete('/follow/:targetUserId', socialController.unfollowUser);

// 获取评论列表
router.get('/comments', socialController.getComments);

// 发布评论
router.post('/comments', socialController.postComment);

module.exports = router;