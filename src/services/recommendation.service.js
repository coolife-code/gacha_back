const WebPage = require('../models/webpage.model');
const UserBehavior = require('../models/user-behavior.model');
const Favorite = require('../models/favorite.model');
const cache = require('../utils/cache.util');

class RecommendationService {
  /**
   * 构建用户画像
   * @param {String} userId - 用户ID
   * @returns {Object} 用户画像数据
   */
  async buildUserProfile(userId) {
    // 尝试从缓存获取
    const cachedProfile = await cache.get(`user_profile:${userId}`);
    if (cachedProfile) {
      return cachedProfile;
    }
    
    // 获取用户行为数据
    const behaviors = await UserBehavior.find({ userId }).sort({ createdAt: -1 }).limit(1000);
    
    // 标签偏好统计
    const tagPreferences = {};
    const categoryPreferences = {};
    
    behaviors.forEach(behavior => {
      // 根据行为类型分配不同权重
      const weight = this.getBehaviorWeight(behavior.behaviorType);
      
      // 统计标签偏好
      behavior.tags.forEach(tag => {
        tagPreferences[tag] = (tagPreferences[tag] || 0) + weight;
      });
      
      // 统计分类偏好
      if (behavior.category) {
        categoryPreferences[behavior.category] = (categoryPreferences[behavior.category] || 0) + weight;
      }
    });
    
    // 应用时间衰减因子
    this.applyTimeDecayFactor(tagPreferences, categoryPreferences);
    
    const profile = {
      userId,
      tagPreferences,
      categoryPreferences,
      lastUpdated: new Date()
    };
    
    // 缓存1小时
    await cache.set(`user_profile:${userId}`, profile, 3600);
    
    return profile;
  }
  
  /**
   * 获取行为权重
   * @param {String} behaviorType - 行为类型
   * @returns {Number} 权重值
   */
  getBehaviorWeight(behaviorType) {
    const weights = {
      'collect': 1.0,    // 收藏权重最高
      'like': 0.8,       // 点赞
      'share': 0.7,      // 分享
      'view': 0.3,       // 浏览
      'draw': 0.5        // 抽取
    };
    return weights[behaviorType] || 0.1;
  }
  
  /**
   * 应用时间衰减因子
   * @param {Object} tagPrefs - 标签偏好
   * @param {Object} categoryPrefs - 分类偏好
   */
  applyTimeDecayFactor(tagPrefs, categoryPrefs) {
    const decayRate = 0.95; // 衰减率
    const now = Date.now();
    
    // 对标签偏好应用衰减
    Object.keys(tagPrefs).forEach(tag => {
      tagPrefs[tag] *= Math.pow(decayRate, 1); // 简化处理
    });
    
    // 对分类偏好应用衰减
    Object.keys(categoryPrefs).forEach(category => {
      categoryPrefs[category] *= Math.pow(decayRate, 1);
    });
  }
  
  /**
   * 基于用户的协同过滤推荐
   * @param {String} userId - 目标用户ID
   * @param {Number} limit - 推荐数量
   * @returns {Array} 推荐网址列表
   */
  async userBasedCollaborativeFiltering(userId, limit = 10) {
    // 获取目标用户画像
    const targetProfile = await this.buildUserProfile(userId);
    
    // 简化实现：基于热门收藏推荐
    const popularFavorites = await Favorite.aggregate([
      {
        $group: {
          _id: "$urlId",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: limit * 2
      }
    ]);
    
    return popularFavorites.map(item => ({
      urlId: item._id,
      score: item.count
    }));
  }
  
  /**
   * 基于内容的推荐
   * @param {String} userId - 用户ID
   * @param {Number} limit - 推荐数量
   * @returns {Array} 推荐网址列表
   */
  async contentBasedRecommendation(userId, limit = 10) {
    // 获取用户画像
    const userProfile = await this.buildUserProfile(userId);
    
    // 获取所有网址
    const allUrls = await WebPage.find({ status: 'active' });
    
    // 计算每个网址与用户偏好的匹配度
    const scores = [];
    for (const url of allUrls) {
      // 避免推荐用户已经收藏的网址
      const isFavorited = await Favorite.exists({ userId, urlId: url._id });
      if (isFavorited) continue;
      
      // 计算标签匹配度
      let tagScore = 0;
      url.tags.forEach(tag => {
        if (userProfile.tagPreferences[tag]) {
          tagScore += userProfile.tagPreferences[tag];
        }
      });
      
      // 计算分类匹配度
      let categoryScore = 0;
      if (userProfile.categoryPreferences[url.category]) {
        categoryScore = userProfile.categoryPreferences[url.category];
      }
      
      // 综合得分
      const totalScore = tagScore * 0.7 + categoryScore * 0.3;
      
      if (totalScore > 0) {
        scores.push({
          urlId: url._id,
          score: totalScore,
          weight: url.weight
        });
      }
    }
    
    // 按得分排序并返回前N个
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, limit);
  }
  
  /**
   * 热门网址推荐
   * @param {Number} limit - 推荐数量
   * @returns {Array} 推荐网址列表
   */
  async popularRecommendation(limit = 10) {
    // 计算网址热度（基于收藏数、浏览数、分享数等）
    const popularUrls = await WebPage.aggregate([
      {
        $project: {
          title: 1,
          url: 1,
          description: 1,
          favicon: 1,
          tags: 1,
          category: 1,
          weight: 1,
          popularity: {
            $add: [
              { $multiply: ["$collectors", 1.0] },
              { $multiply: ["$views", 0.3] },
              { $multiply: ["$shares", 0.7] },
              { $multiply: ["$likes", 0.5] }
            ]
          }
        }
      },
      {
        $sort: { popularity: -1, weight: -1 }
      },
      {
        $limit: limit
      }
    ]);
    
    return popularUrls.map(url => ({
      urlId: url._id,
      score: url.popularity,
      weight: url.weight
    }));
  }
  
  /**
   * 混合推荐策略
   * @param {String} userId - 用户ID
   * @param {Number} limit - 推荐数量
   * @returns {Array} 推荐网址列表
   */
  async hybridRecommendation(userId, limit = 20) {
    // 获取各种推荐结果
    const [collaborativeResults, contentResults, popularResults] = await Promise.all([
      this.userBasedCollaborativeFiltering(userId, limit),
      this.contentBasedRecommendation(userId, limit),
      this.popularRecommendation(limit)
    ]);
    
    // 合并结果并去重
    const combinedResults = new Map();
    
    // 协同过滤结果（权重0.4）
    collaborativeResults.forEach(item => {
      const score = (combinedResults.get(item.urlId.toString()) || 0) + item.score * 0.4;
      combinedResults.set(item.urlId.toString(), score);
    });
    
    // 内容推荐结果（权重0.4）
    contentResults.forEach(item => {
      const score = (combinedResults.get(item.urlId.toString()) || 0) + item.score * 0.4;
      combinedResults.set(item.urlId.toString(), score);
    });
    
    // 热门推荐结果（权重0.2）
    popularResults.forEach(item => {
      const score = (combinedResults.get(item.urlId.toString()) || 0) + item.score * 0.2;
      combinedResults.set(item.urlId.toString(), score);
    });
    
    // 转换为数组并排序
    const finalResults = Array.from(combinedResults.entries())
      .map(([urlId, score]) => ({ urlId, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    
    return finalResults;
  }
  
  /**
   * 构建个性化网址池
   * @param {String} userId - 用户ID
   * @param {Number} poolSize - 池大小
   * @returns {Array} 个性化网址池
   */
  async buildPersonalizedUrlPool(userId, poolSize = 100) {
    // 获取混合推荐结果
    const recommendations = await this.hybridRecommendation(userId, poolSize * 2);
    
    // 获取推荐网址详细信息
    const urlIds = recommendations.map(item => item.urlId);
    const urls = await WebPage.find({
      _id: { $in: urlIds },
      status: 'active',
      weight: { $gt: 0 }
    });
    
    // 结合推荐得分和原始权重
    const personalizedPool = urls.map(url => {
      const recommendation = recommendations.find(item => item.urlId.toString() === url._id.toString());
      const recommendationScore = recommendation ? recommendation.score : 0;
      
      // 调整权重：原始权重 + 推荐得分加成
      const adjustedWeight = url.weight + (recommendationScore * 0.1);
      
      return {
        ...url.toObject(),
        weight: Math.max(1, adjustedWeight) // 确保权重不小于1
      };
    });
    
    // 如果推荐结果不足，补充热门网址
    if (personalizedPool.length < poolSize) {
      const additionalUrls = await WebPage.find({
        status: 'active',
        weight: { $gt: 0 },
        _id: { $nin: personalizedPool.map(item => item._id) }
      })
      .sort({ weight: -1 })
      .limit(poolSize - personalizedPool.length);
      
      personalizedPool.push(...additionalUrls.map(url => url.toObject()));
    }
    
    return personalizedPool.slice(0, poolSize);
  }
  
  /**
   * 记录用户行为
   * @param {String} userId - 用户ID
   * @param {String} urlId - 网址ID
   * @param {String} behaviorType - 行为类型
   * @param {Array} tags - 标签
   * @param {String} category - 分类
   */
  async recordUserBehavior(userId, urlId, behaviorType, tags = [], category = '') {
    const behavior = new UserBehavior({
      userId,
      urlId,
      behaviorType,
      tags,
      category
    });
    
    await behavior.save();
    
    // 清除用户画像缓存
    await cache.del(`user_profile:${userId}`);
  }
}

module.exports = new RecommendationService();