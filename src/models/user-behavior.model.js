const mongoose = require('mongoose');

const userBehaviorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
    index: true
  },
  urlId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'WebPage',
    index: true
  },
  behaviorType: {
    type: String,
    required: true,
    enum: ['view', 'collect', 'like', 'share', 'draw', 'comment'],
    index: true
  },
  duration: {
    type: Number,
    default: 0, // 浏览时长（秒）
    min: 0
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 20
  }],
  category: {
    type: String,
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// 索引
userBehaviorSchema.index({ userId: 1, behaviorType: 1, createdAt: -1 });
userBehaviorSchema.index({ urlId: 1, behaviorType: 1 });

module.exports = mongoose.model('UserBehavior', userBehaviorSchema);