const User = require('../models/user.model');
const SocialInteraction = require('../models/social-interaction.model');
const WebPage = require('../models/webpage.model');

class SocialService {
  // 获取动态流
  async getFeed(userId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    
    // 获取用户关注的人
    const user = await User.findById(userId);
    const followingIds = user.following;
    
    // 获取关注用户的动态
    const [interactions, total] = await Promise.all([
      SocialInteraction.find({
        userId: { $in: followingIds },
        action: { $in: ['collect', 'share', 'comment'] }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'nickname avatar')
      .populate('targetId'),
      SocialInteraction.countDocuments({
        userId: { $in: followingIds },
        action: { $in: ['collect', 'share', 'comment'] }
      })
    ]);
    
    const list = interactions.map(interaction => {
      let url = null;
      if (interaction.targetType === 'url') {
        url = {
          id: interaction.targetId._id,
          title: interaction.targetId.title,
          url: interaction.targetId.url,
          favicon: interaction.targetId.favicon
        };
      }
      
      return {
        id: interaction._id,
        userId: interaction.userId._id,
        user: {
          nickname: interaction.userId.nickname,
          avatar: interaction.userId.avatar
        },
        action: interaction.action,
        url,
        content: interaction.content,
        createdAt: interaction.createdAt
      };
    });
    
    return {
      list,
      pagination: {
        page,
        limit,
        total
      }
    };
  }
  
  // 获取关注列表
  async getFollowing(userId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    
    const user = await User.findById(userId).populate({
      path: 'following',
      options: { skip, limit }
    });
    
    const list = user.following.map(followingUser => ({
      id: followingUser._id,
      nickname: followingUser.nickname,
      avatar: followingUser.avatar,
      isFollowing: true
    }));
    
    const total = user.following.length;
    
    return {
      list,
      pagination: {
        page,
        limit,
        total
      }
    };
  }
  
  // 获取粉丝列表
  async getFollowers(userId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    
    const [followers, total] = await Promise.all([
      User.find({ following: userId })
        .skip(skip)
        .limit(limit),
      User.countDocuments({ following: userId })
    ]);
    
    const list = followers.map(follower => ({
      id: follower._id,
      nickname: follower.nickname,
      avatar: follower.avatar,
      isFollowing: follower.following.includes(userId)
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
  
  // 关注用户
  async followUser(userId, targetUserId) {
    // 不能关注自己
    if (userId === targetUserId) {
      throw new Error('不能关注自己');
    }
    
    // 检查目标用户是否存在
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      throw new Error('目标用户不存在');
    }
    
    // 更新关注关系
    await Promise.all([
      User.findByIdAndUpdate(userId, {
        $addToSet: { following: targetUserId }
      }),
      User.findByIdAndUpdate(targetUserId, {
        $addToSet: { followers: userId }
      })
    ]);
    
    return {
      success: true,
      following: true
    };
  }
  
  // 取消关注
  async unfollowUser(userId, targetUserId) {
    // 更新关注关系
    await Promise.all([
      User.findByIdAndUpdate(userId, {
        $pull: { following: targetUserId }
      }),
      User.findByIdAndUpdate(targetUserId, {
        $pull: { followers: userId }
      })
    ]);
    
    return {
      success: true,
      following: false
    };
  }
  
  // 获取评论列表
  async getComments(targetId, targetType, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    
    const [comments, total] = await Promise.all([
      SocialInteraction.find({
        targetId,
        targetType,
        action: 'comment'
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'nickname avatar'),
      SocialInteraction.countDocuments({
        targetId,
        targetType,
        action: 'comment'
      })
    ]);
    
    const list = comments.map(comment => ({
      id: comment._id,
      userId: comment.userId._id,
      user: {
        nickname: comment.userId.nickname,
        avatar: comment.userId.avatar
      },
      content: comment.content,
      likes: comment.likes,
      liked: false, // 需要根据当前用户判断
      replyTo: comment.parentId ? { userId: comment.parentId.userId } : null,
      createdAt: comment.createdAt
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
  
  // 发布评论
  async postComment(userId, { targetId, targetType, content, parentId }) {
    const comment = new SocialInteraction({
      userId,
      targetId,
      targetType,
      action: 'comment',
      content,
      parentId: parentId || null
    });
    
    await comment.save();
    
    return {
      success: true,
      comment: {
        id: comment._id
      }
    };
  }
}

module.exports = new SocialService();