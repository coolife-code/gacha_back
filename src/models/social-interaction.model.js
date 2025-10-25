const mongoose = require('mongoose');

const socialInteractionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
    index: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  targetType: {
    type: String,
    required: true,
    enum: ['url', 'user', 'comment'],
    index: true
  },
  action: {
    type: String,
    required: true,
    enum: ['comment', 'share', 'like', 'follow'],
    index: true
  },
  content: {
    type: String,
    default: '',
    maxlength: 1000
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SocialInteraction'
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// 索引
socialInteractionSchema.index({ userId: 1, targetId: 1, action: 1 });
socialInteractionSchema.index({ targetId: 1, action: 1 });
socialInteractionSchema.index({ parentId: 1 });

module.exports = mongoose.model('SocialInteraction', socialInteractionSchema);