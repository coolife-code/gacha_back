const User = require('../models/user.model');
const Favorite = require('../models/favorite.model');
const DrawRecord = require('../models/draw-record.model');
const SocialInteraction = require('../models/social-interaction.model');

class UserService {
  // 查找或创建用户
  async findOrCreateUser(wechatUserInfo) {
    let user = await User.findOne({ openid: wechatUserInfo.openid });
    
    if (!user) {
      // 新用户
      user = new User({
        openid: wechatUserInfo.openid,
        unionid: wechatUserInfo.unionid,
        nickname: `用户${Math.floor(Math.random() * 10000)}`, // 默认昵称
        avatar: '', // 默认头像
        isNewUser: true
      });
      
      await user.save();
    } else {
      // 更新用户信息
      user.lastLoginAt = new Date();
      user.isNewUser = false;
      await user.save();
    }
    
    return user;
  }
  
  // 获取用户信息
  async getUserInfo(userId) {
    const user = await User.findById(userId).select('-openid -unionid');
    
    if (!user) {
      throw new Error('用户不存在');
    }
    
    return {
      id: user._id,
      nickname: user.nickname,
      avatar: user.avatar,
      gender: user.gender,
      city: user.city,
      province: user.province,
      country: user.country,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      favoritesCount: user.favorites.length,
      createdAt: user.createdAt
    };
  }
  
  // 更新用户信息
  async updateUserInfo(userId, updateData) {
    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-openid -unionid');
    
    if (!user) {
      throw new Error('用户不存在');
    }
    
    return {
      id: user._id,
      nickname: user.nickname,
      avatar: user.avatar,
      gender: user.gender,
      city: user.city,
      province: user.province,
      country: user.country
    };
  }
  
  // 获取用户统计数据
  async getUserStats(userId) {
    const [user, favoritesCount, followersCount, followingCount] = await Promise.all([
      User.findById(userId),
      Favorite.countDocuments({ userId }),
      User.countDocuments({ following: userId }),
      User.countDocuments({ followers: userId })
    ]);
    
    // 检查是否需要重置每日抽取次数
    const today = new Date().toDateString();
    const lastDrawDate = user.lastDrawDate ? new Date(user.lastDrawDate).toDateString() : '';
    
    let dailyDrawCount = user.dailyDrawCount;
    let streakDays = user.streakDays;
    
    if (lastDrawDate !== today) {
      dailyDrawCount = 0;
      
      // 更新连续天数
      if (lastDrawDate) {
        const last = new Date(lastDrawDate);
        const current = new Date(today);
        const diffTime = current - last;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          streakDays += 1;
        } else if (diffDays > 1) {
          streakDays = 1; // 中断连续
        }
      }
    }
    
    const remainingDraws = Math.max(0, 5 - dailyDrawCount);
    
    return {
      dailyDrawCount,
      remainingDraws,
      totalDrawCount: user.totalDrawCount,
      streakDays,
      collectionCount: favoritesCount,
      followersCount,
      followingCount
    };
  }
}

module.exports = new UserService();