const Favorite = require('../models/favorite.model');
const WebPage = require('../models/webpage.model');
const User = require('../models/user.model');
const recommendationService = require('./recommendation.service');

class CollectionService {
  // 获取收藏列表
  async getCollections(userId, page = 1, limit = 20, sortBy = 'createdAt', order = 'desc') {
    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;
    
    const [favorites, total] = await Promise.all([
      Favorite.find({ userId })
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('urlId'),
      Favorite.countDocuments({ userId })
    ]);
    
    const list = favorites.map(fav => ({
      id: fav._id,
      url: {
        id: fav.urlId._id,
        title: fav.urlId.title,
        url: fav.urlId.url,
        description: fav.urlId.description,
        favicon: fav.urlId.favicon,
        tags: fav.urlId.tags
      },
      note: fav.note,
      tags: fav.tags,
      createdAt: fav.createdAt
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
  
  // 添加收藏
  async addCollection(userId, { urlId, note, tags }) {
    // 检查是否已收藏
    const existingFavorite = await Favorite.findOne({ userId, urlId });
    if (existingFavorite) {
      throw new Error('该网址已被收藏');
    }
    
    // 创建收藏记录
    const favorite = new Favorite({
      userId,
      urlId,
      note: note || '',
      tags: tags || []
    });
    
    await favorite.save();
    
    // 更新用户收藏列表
    await User.findByIdAndUpdate(userId, {
      $addToSet: { favorites: urlId }
    });
    
    // 更新网址收藏数
    await WebPage.findByIdAndUpdate(urlId, {
      $inc: { collectors: 1 }
    });
    
    // 记录用户行为
    const webpage = await WebPage.findById(urlId);
    if (webpage) {
      await recommendationService.recordUserBehavior(userId, urlId, 'collect', webpage.tags, webpage.category);
    }
    
    return {
      success: true,
      collected: true
    };
  }
  
  // 取消收藏
  async removeCollection(userId, urlId) {
    // 检查是否已收藏
    const favorite = await Favorite.findOneAndDelete({ userId, urlId });
    if (!favorite) {
      throw new Error('该网址未被收藏');
    }
    
    // 更新用户收藏列表
    await User.findByIdAndUpdate(userId, {
      $pull: { favorites: urlId }
    });
    
    // 更新网址收藏数
    await WebPage.findByIdAndUpdate(urlId, {
      $inc: { collectors: -1 }
    });
    
    return {
      success: true,
      collected: false
    };
  }
  
  // 检查收藏状态
  async checkCollectionStatus(userId, urlIds) {
    const favorites = await Favorite.find({
      userId,
      urlId: { $in: urlIds }
    });
    
    const status = {};
    urlIds.forEach(urlId => {
      status[urlId] = favorites.some(fav => fav.urlId.toString() === urlId);
    });
    
    return status;
  }
}

module.exports = new CollectionService();