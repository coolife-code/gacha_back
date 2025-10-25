const logger = require('../utils/logger.util');

// 自定义错误类
class AppError extends Error {
  constructor(message, statusCode = 500, code = 10005) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// 全局错误处理中间件
function globalErrorHandler(err, req, res, next) {
  // 记录错误日志
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  
  // 默认错误响应
  let statusCode = err.statusCode || 500;
  let code = err.code || 10005;
  let message = err.message || '服务器内部错误';
  
  // 生产环境不暴露错误堆栈
  if (process.env.NODE_ENV === 'production' && !err.isOperational) {
    message = '服务器内部错误';
  }
  
  res.status(statusCode).json({
    code,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

module.exports = globalErrorHandler;
module.exports.AppError = AppError;