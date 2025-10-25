const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  openid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  unionid: {
    type: String,
    index: true
  },
  nickname: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  avatar: {
    type: String,
    default: ''
  },
  gender: {
    type: Number,
    default: 0, // 0:未知, 1:男, 2:女
    enum: [0, 1, 2]
  },
  city: {
    type: String,
    default: ''
  },
  province: {
    type: String,
    default: ''
  },
  country: {
    type: String,
    default: ''
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WebPage'
  }],
  dailyDrawCount: {
    type: Number,
    default: 0
  },
  lastDrawDate: {
    type: Date
  },
  totalDrawCount: {
    type: Number,
    default: 0
  },
  streakDays: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true
});

// 索引
userSchema.index({ openid: 1 });
userSchema.index({ following: 1 });
userSchema.index({ followers: 1 });

module.exports = mongoose.model('User', userSchema);