const jwtUtil = require('../utils/jwt.util');
const wechatUtil = require('../utils/wechat.util');

class AuthService {
  // 通过微信code获取用户信息
  async getWechatUserInfo(code) {
    return await wechatUtil.getWechatUserInfo(code);
  }
  
  // 生成JWT Token
  generateToken(payload) {
    return jwtUtil.generateToken(payload);
  }
  
  // 验证Token
  verifyToken(token) {
    return jwtUtil.verifyToken(token);
  }
}

module.exports = new AuthService();