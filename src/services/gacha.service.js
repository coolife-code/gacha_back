const WebPage = require('../models/webpage.model');
const DrawRecord = require('../models/draw-record.model');
const User = require('../models/user.model');
const recommendationService = require('./recommendation.service');

class GachaService {
  // 执行智能扭蛋抽取
  async draw(userId) {
    // 1. 检查用户当日抽取次数
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }
    
    // 检查是否需要重置每日次数
    const today = new Date().toDateString();
    const lastDrawDate = user.lastDrawDate ? new Date(user.lastDrawDate).toDateString() : '';
    
    let dailyDrawCount = user.dailyDrawCount;
    
    if (lastDrawDate !== today) {
      dailyDrawCount = 0;
    }
    
    if (dailyDrawCount >= 5) {
      throw new Error('当日抽取次数已达上限');
    }
    
    // 2. 构建个性化网址池（集成推荐系统）
    const urlPool = await recommendationService.buildPersonalizedUrlPool(userId, 100);
    
    if (urlPool.length === 0) {
      throw new Error('暂无可抽取的网址');
    }
    
    // 3. 执行加权随机抽取
    const selectedUrl = this.weightedDraw(urlPool);
    
    // 4. 创建抽取记录
    const drawRecord = new DrawRecord({
      userId,
      urlId: selectedUrl._id,
      urlInfo: {
        title: selectedUrl.title,
        url: selectedUrl.url,
        description: selectedUrl.description,
        favicon: selectedUrl.favicon,
        tags: selectedUrl.tags
      }
    });
    await drawRecord.save();
    
    // 5. 更新用户抽取次数
    await User.findByIdAndUpdate(userId, {
      $inc: {
        dailyDrawCount: 1,
        totalDrawCount: 1
      },
      lastDrawDate: new Date()
    });
    
    // 6. 更新网址权重
    await WebPage.findByIdAndUpdate(selectedUrl._id, {
      $inc: { 
        weight: 0.5,
        collectors: selectedUrl.collectors + 1
      }
    });
    
    // 7. 记录用户行为
    await recommendationService.recordUserBehavior(userId, selectedUrl._id, 'draw', selectedUrl.tags, selectedUrl.category);
    
    return {
      url: {
        id: selectedUrl._id,
        title: selectedUrl.title,
        url: selectedUrl.url,
        description: selectedUrl.description,
        favicon: selectedUrl.favicon,
        tags: selectedUrl.tags,
        collected: false
      }
    };
  }
  
  // 加权随机抽取算法
  weightedDraw(urlPool) {
    const totalWeight = urlPool.reduce((sum, item) => sum + item.weight, 0);
    const random = Math.random() * totalWeight;
    
    let currentWeight = 0;
    for (const item of urlPool) {
      currentWeight += item.weight;
      if (random <= currentWeight) {
        return item;
      }
    }
    
    return urlPool[0];
  }
  
  // 获取抽取历史
  async getDrawHistory(userId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    
    const [records, total] = await Promise.all([
      DrawRecord.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('urlId', 'title url favicon'),
      DrawRecord.countDocuments({ userId })
    ]);
    
    const list = records.map(record => ({
      id: record._id,
      url: {
        id: record.urlId._id,
        title: record.urlId.title,
        url: record.urlId.url,
        favicon: record.urlId.favicon
      },
      createdAt: record.createdAt
    }));
    
    return {
      list,
      pagination: {
        page,
        limit,
        total
      }
    };
  }
  
  // 获取抽取状态
  async getDrawStatus(userId) {
    const user = await User.findById(userId);
    
    const today = new Date().toDateString();
    const lastDrawDate = user.lastDrawDate ? new Date(user.lastDrawDate).toDateString() : '';
    
    let dailyDrawCount = user.dailyDrawCount;
    let streakDays = user.streakDays;
    
    if (lastDrawDate !== today) {
      dailyDrawCount = 0;
    }
    
    const remainingDraws = Math.max(0, 5 - dailyDrawCount);
    
    return {
      dailyDrawCount,
      remainingDraws,
      lastDrawDate: user.lastDrawDate,
      streakDays
    };
  }
  
  // 获取抽取统计
  async getDrawStats(userId) {
    const user = await User.findById(userId);
    
    const today = new Date().toDateString();
    const lastDrawDate = user.lastDrawDate ? new Date(user.lastDrawDate).toDateString() : '';
    
    let dailyDrawCount = user.dailyDrawCount;
    
    if (lastDrawDate !== today) {
      dailyDrawCount = 0;
    }
    
    const remainingDraws = Math.max(0, 5 - dailyDrawCount);
    
    return {
      dailyDrawCount,
      remainingDraws,
      totalDrawCount: user.totalDrawCount
    };
  }
}

module.exports = new GachaService();