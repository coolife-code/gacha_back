const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

// 加载环境变量
require('dotenv').config();

// 导入中间件
const authMiddleware = require('./middleware/auth.middleware');
const errorMiddleware = require('./middleware/error.middleware');
const loggerMiddleware = require('./middleware/logger.middleware');

// 导入路由
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const gachaRoutes = require('./routes/gacha.routes');
const collectionRoutes = require('./routes/collection.routes');
const socialRoutes = require('./routes/social.routes');
const websiteRoutes = require('./routes/website.routes');
const recommendationRoutes = require('./routes/recommendation.routes');

// 创建Express应用
const app = express();

// 基础中间件
app.use(helmet()); // 安全头部
app.use(compression()); // 压缩响应
app.use(cors()); // 跨域支持
app.use(express.json({ limit: '10mb' })); // JSON解析
app.use(express.urlencoded({ extended: true })); // URL编码解析

// 日志中间件
app.use(loggerMiddleware);

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 15分钟内最多100个请求
});
app.use(limiter);

// 路由
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', authMiddleware, userRoutes);
app.use('/api/v1/gacha', authMiddleware, gachaRoutes);
app.use('/api/v1/collections', authMiddleware, collectionRoutes);
app.use('/api/v1/social', authMiddleware, socialRoutes);
app.use('/api/v1/websites', websiteRoutes);
app.use('/api/v1/recommendations', authMiddleware, recommendationRoutes);

// 健康检查端点
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 错误处理中间件
app.use(errorMiddleware);

// 数据库连接
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gacha_machine', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB连接成功');
})
.catch((err) => {
  console.error('MongoDB连接失败:', err);
  process.exit(1);
});

// 启动服务器
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('SIGTERM信号接收，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    mongoose.connection.close(() => {
      console.log('数据库连接已关闭');
      process.exit(0);
    });
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT信号接收，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    mongoose.connection.close(() => {
      console.log('数据库连接已关闭');
      process.exit(0);
    });
  });
});

module.exports = app;