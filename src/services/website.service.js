const WebPage = require('../models/webpage.model');

class WebsiteService {
  // 获取网址详情
  async getWebsiteInfo(urlId) {
    const webpage = await WebPage.findById(urlId);
    
    if (!webpage) {
      throw new Error('网址不存在');
    }
    
    // 增加浏览次数
    await WebPage.findByIdAndUpdate(urlId, {
      $inc: { views: 1 }
    });
    
    return {
      id: webpage._id,
      title: webpage.title,
      url: webpage.url,
      description: webpage.description,
      favicon: webpage.favicon,
      screenshot: webpage.screenshot,
      domain: webpage.domain,
      tags: webpage.tags,
      category: webpage.category,
      
      stats: {
        collectors: webpage.collectors,
        views: webpage.views,
        likes: webpage.likes,
        shares: webpage.shares
      },
      
      createdAt: webpage.createdAt
    };
  }
  
  // 获取相关推荐
  async getRecommendations(urlId, limit = 10) {
    // 基于相同标签推荐
    const targetUrl = await WebPage.findById(urlId);
    if (!targetUrl) {
      throw new Error('网址不存在');
    }
    
    // 查找具有相同标签的网址
    const relatedUrls = await WebPage.find({
      _id: { $ne: urlId },
      tags: { $in: targetUrl.tags },
      status: 'active'
    })
    .limit(limit);
    
    return {
      list: relatedUrls.map(url => ({
        id: url._id,
        title: url.title,
        url: url.url,
        favicon: url.favicon,
        description: url.description
      }))
    };
  }
}

module.exports = new WebsiteService();