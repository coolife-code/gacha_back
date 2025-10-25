const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/app');

// 认证中间件
function authMiddleware(req, res, next) {
  // 获取Token
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({
      code: 10002,
      message: '认证失败：缺少访问令牌'
    });
  }
  
  // 验证Token
  try {
    const decoded = jwt.verify(token, jwtConfig.secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      code: 10002,
      message: '认证失败：无效的访问令牌'
    });
  }
}

// 可选认证中间件（用于可选登录的接口）
function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token) {
    try {
      const decoded = jwt.verify(token, jwtConfig.secret);
      req.user = decoded;
    } catch (error) {
      // Token无效，但不阻止访问
      req.user = null;
    }
  } else {
    req.user = null;
  }
  
  next();
}

module.exports = authMiddleware;
module.exports.optionalAuth = optionalAuthMiddleware;