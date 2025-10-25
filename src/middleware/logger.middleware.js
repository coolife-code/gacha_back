const logger = require('../utils/logger.util');

// 请求日志中间件
function requestLogger(req, res, next) {
  const start = Date.now();
  
  // 记录请求开始
  logger.info(`→ ${req.method} ${req.originalUrl}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user ? req.user.id : null
  });
  
  // 记录响应结束
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`← ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`, {
      userId: req.user ? req.user.id : null,
      responseSize: res.get('Content-Length')
    });
  });
  
  next();
}

module.exports = requestLogger;