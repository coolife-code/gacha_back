const websiteService = require('../services/website.service');

class WebsiteController {
  // 获取网址详情
  async getWebsiteInfo(req, res) {
    try {
      const { urlId } = req.params;
      
      const website = await websiteService.getWebsiteInfo(urlId);
      
      res.json({
        code: 0,
        message: 'success',
        data: website
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取相关推荐
  async getRecommendations(req, res) {
    try {
      const { urlId } = req.params;
      const { limit = 10 } = req.query;
      
      const recommendations = await websiteService.getRecommendations(urlId, parseInt(limit));
      
      res.json({
        code: 0,
        message: 'success',
        data: recommendations
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
}

module.exports = new WebsiteController();