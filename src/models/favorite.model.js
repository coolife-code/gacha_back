const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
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
  tags: [{
    type: String,
    trim: true,
    maxlength: 20
  }],
  note: {
    type: String,
    default: '',
    maxlength: 500
  }
}, {
  timestamps: true
});

// 复合索引确保用户不能重复收藏同一个网址
favoriteSchema.index({ userId: 1, urlId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);