const socialService = require('../services/social.service');

class SocialController {
  // 获取动态流
  async getFeed(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      
      const feed = await socialService.getFeed(userId, parseInt(page), parseInt(limit));
      
      res.json({
        code: 0,
        message: 'success',
        data: feed
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取关注列表
  async getFollowing(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      
      const following = await socialService.getFollowing(userId, parseInt(page), parseInt(limit));
      
      res.json({
        code: 0,
        message: 'success',
        data: following
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取粉丝列表
  async getFollowers(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      
      const followers = await socialService.getFollowers(userId, parseInt(page), parseInt(limit));
      
      res.json({
        code: 0,
        message: 'success',
        data: followers
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 关注用户
  async followUser(req, res) {
    try {
      const userId = req.user.id;
      const { targetUserId } = req.params;
      
      const result = await socialService.followUser(userId, targetUserId);
      
      res.json({
        code: 0,
        message: 'success',
        data: result
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 取消关注
  async unfollowUser(req, res) {
    try {
      const userId = req.user.id;
      const { targetUserId } = req.params;
      
      const result = await socialService.unfollowUser(userId, targetUserId);
      
      res.json({
        code: 0,
        message: 'success',
        data: result
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取评论列表
  async getComments(req, res) {
    try {
      const { targetId, targetType, page = 1, limit = 20 } = req.query;
      
      const comments = await socialService.getComments(targetId, targetType, parseInt(page), parseInt(limit));
      
      res.json({
        code: 0,
        message: 'success',
        data: comments
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 发布评论
  async postComment(req, res) {
    try {
      const userId = req.user.id;
      const { targetId, targetType, content, parentId } = req.body;
      
      const comment = await socialService.postComment(userId, { targetId, targetType, content, parentId });
      
      res.json({
        code: 0,
        message: 'success',
        data: comment
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
}

module.exports = new SocialController();