const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/app');

class JwtUtil {
  // 生成Token
  generateToken(payload) {
    return jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn
    });
  }
  
  // 验证Token
  verifyToken(token) {
    try {
      return jwt.verify(token, jwtConfig.secret);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
  
  // 解析Token（不抛出异常）
  decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports = new JwtUtil();