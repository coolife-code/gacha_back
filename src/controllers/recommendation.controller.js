const recommendationService = require('../services/recommendation.service');
const WebPage = require('../models/webpage.model');

class RecommendationController {
  // 获取个性化推荐
  async getPersonalizedRecommendations(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 20 } = req.query;
      
      const recommendations = await recommendationService.hybridRecommendation(userId, parseInt(limit));
      
      // 获取详细网址信息
      const urlIds = recommendations.map(item => item.urlId);
      const urls = await WebPage.find({
        _id: { $in: urlIds }
      });
      
      // 合并推荐结果和网址信息
      const result = recommendations.map(rec => {
        const url = urls.find(u => u._id.toString() === rec.urlId.toString());
        return {
          id: url._id,
          title: url.title,
          url: url.url,
          description: url.description,
          favicon: url.favicon,
          tags: url.tags,
          weight: url.weight,
          score: rec.score
        };
      });
      
      res.json({
        code: 0,
        message: 'success',
        data: {
          list: result
        }
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取热门推荐
  async getPopularRecommendations(req, res) {
    try {
      const { limit = 20 } = req.query;
      
      const recommendations = await recommendationService.popularRecommendation(parseInt(limit));
      
      // 获取详细网址信息
      const urlIds = recommendations.map(item => item.urlId);
      const urls = await WebPage.find({
        _id: { $in: urlIds }
      });
      
      // 合并推荐结果和网址信息
      const result = recommendations.map(rec => {
        const url = urls.find(u => u._id.toString() === rec.urlId.toString());
        return {
          id: url._id,
          title: url.title,
          url: url.url,
          description: url.description,
          favicon: url.favicon,
          tags: url.tags,
          collectors: url.collectors,
          views: url.views,
          shares: url.shares,
          likes: url.likes
        };
      });
      
      res.json({
        code: 0,
        message: 'success',
        data: {
          list: result
        }
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取相关推荐
  async getRelatedRecommendations(req, res) {
    try {
      const { urlId } = req.params;
      const { limit = 10 } = req.query;
      
      // 简化实现：基于相同标签推荐
      const targetUrl = await WebPage.findById(urlId);
      if (!targetUrl) {
        return res.status(404).json({
          code: 10004,
          message: '网址不存在'
        });
      }
      
      // 查找具有相同标签的网址
      const relatedUrls = await WebPage.find({
        _id: { $ne: urlId },
        tags: { $in: targetUrl.tags },
        status: 'active'
      })
      .limit(parseInt(limit));
      
      const result = relatedUrls.map(url => ({
        id: url._id,
        title: url.title,
        url: url.url,
        favicon: url.favicon,
        similarity: this.calculateTagSimilarity(targetUrl.tags, url.tags)
      }));
      
      // 按相似度排序
      result.sort((a, b) => b.similarity - a.similarity);
      
      res.json({
        code: 0,
        message: 'success',
        data: {
          list: result
        }
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 计算标签相似度
  calculateTagSimilarity(tags1, tags2) {
    const set1 = new Set(tags1);
    const set2 = new Set(tags2);
    
    const intersection = [...set1].filter(tag => set2.has(tag)).length;
    const union = new Set([...tags1, ...tags2]).size;
    
    return union === 0 ? 0 : intersection / union;
  }
  
  // 获取用户偏好分析
  async getUserPreferences(req, res) {
    try {
      const userId = req.user.id;
      
      const userProfile = await recommendationService.buildUserProfile(userId);
      
      res.json({
        code: 0,
        message: 'success',
        data: {
          tagPreferences: userProfile.tagPreferences,
          categoryPreferences: userProfile.categoryPreferences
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

module.exports = new RecommendationController();