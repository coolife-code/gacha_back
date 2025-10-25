const authService = require('../services/auth.service');
const userService = require('../services/user.service');

class AuthController {
  // 微信登录
  async login(req, res) {
    try {
      const { code } = req.body;
      
      // 参数验证
      if (!code) {
        return res.status(400).json({
          code: 10001,
          message: '微信登录凭证不能为空'
        });
      }
      
      // 通过微信code获取用户信息
      const wechatUserInfo = await authService.getWechatUserInfo(code);
      
      // 查找或创建用户
      const user = await userService.findOrCreateUser(wechatUserInfo);
      
      // 生成JWT token
      const token = authService.generateToken({ id: user._id });
      
      // 获取用户统计数据
      const stats = await userService.getUserStats(user._id);
      
      res.json({
        code: 0,
        message: 'success',
        data: {
          token,
          user: {
            id: user._id,
            nickname: user.nickname,
            avatar: user.avatar,
            isNewUser: user.isNewUser || false
          },
          stats
        }
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
}

module.exports = new AuthController();