const collectionService = require('../services/collection.service');

class CollectionController {
  // 获取收藏列表
  async getCollections(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, sortBy = 'createdAt', order = 'desc' } = req.query;
      
      const collections = await collectionService.getCollections(
        userId, 
        parseInt(page), 
        parseInt(limit),
        sortBy,
        order
      );
      
      res.json({
        code: 0,
        message: 'success',
        data: collections
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 添加收藏
  async addCollection(req, res) {
    try {
      const userId = req.user.id;
      const { urlId, note, tags } = req.body;
      
      const result = await collectionService.addCollection(userId, { urlId, note, tags });
      
      res.json({
        code: 0,
        message: 'success',
        data: result
      });
    } catch (error) {
      let code = 10005;
      let message = error.message;
      
      if (message.includes('已收藏')) {
        code = 30001;
      }
      
      res.status(400).json({
        code,
        message
      });
    }
  }
  
  // 取消收藏
  async removeCollection(req, res) {
    try {
      const userId = req.user.id;
      const { urlId } = req.params;
      
      const result = await collectionService.removeCollection(userId, urlId);
      
      res.json({
        code: 0,
        message: 'success',
        data: result
      });
    } catch (error) {
      let code = 10005;
      let message = error.message;
      
      if (message.includes('未收藏')) {
        code = 30002;
      }
      
      res.status(400).json({
        code,
        message
      });
    }
  }
  
  // 检查收藏状态
  async checkCollectionStatus(req, res) {
    try {
      const userId = req.user.id;
      const { urlIds } = req.body;
      
      const status = await collectionService.checkCollectionStatus(userId, urlIds);
      
      res.json({
        code: 0,
        message: 'success',
        data: { status }
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
}

module.exports = new CollectionController();