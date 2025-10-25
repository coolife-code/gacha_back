const redis = require('redis');
const { host, port, password, db, ttl } = require('../config/redis');
const logger = require('./logger.util');

// 创建Redis客户端
const client = redis.createClient({
  host,
  port,
  password: password || undefined,
  db
});

// 连接Redis
client.connect()
  .then(() => {
    logger.info('Redis连接成功');
  })
  .catch((err) => {
    logger.error('Redis连接失败:', err);
  });

// 监听连接错误
client.on('error', (err) => {
  logger.error('Redis错误:', err);
});

class CacheUtil {
  // 获取缓存
  async get(key) {
    try {
      const value = await client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Cache get error:', error);
      return null;
    }
  }
  
  // 设置缓存
  async set(key, value, expiration = ttl) {
    try {
      await client.setEx(key, expiration, JSON.stringify(value));
    } catch (error) {
      logger.error('Cache set error:', error);
    }
  }
  
  // 删除缓存
  async del(key) {
    try {
      await client.del(key);
    } catch (error) {
      logger.error('Cache delete error:', error);
    }
  }
  
  // 批量删除缓存（支持模式匹配）
  async delPattern(pattern) {
    try {
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(keys);
      }
    } catch (error) {
      logger.error('Cache delete pattern error:', error);
    }
  }
  
  // 检查键是否存在
  async exists(key) {
    try {
      return await client.exists(key);
    } catch (error) {
      logger.error('Cache exists error:', error);
      return false;
    }
  }
  
  // 设置过期时间
  async expire(key, seconds) {
    try {
      await client.expire(key, seconds);
    } catch (error) {
      logger.error('Cache expire error:', error);
    }
  }
}

module.exports = new CacheUtil();