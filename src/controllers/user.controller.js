const userService = require('../services/user.service');

class UserController {
  // 获取用户信息
  async getUserInfo(req, res) {
    try {
      const userId = req.user.id;
      const user = await userService.getUserInfo(userId);
      
      res.json({
        code: 0,
        message: 'success',
        data: user
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 更新用户信息
  async updateUserInfo(req, res) {
    try {
      const userId = req.user.id;
      const { nickname, avatar } = req.body;
      
      const user = await userService.updateUserInfo(userId, { nickname, avatar });
      
      res.json({
        code: 0,
        message: 'success',
        data: user
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取用户统计数据
  async getUserStats(req, res) {
    try {
      const userId = req.user.id;
      const stats = await userService.getUserStats(userId);
      
      res.json({
        code: 0,
        message: 'success',
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
}

module.exports = new UserController();