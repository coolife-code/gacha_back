const mongoose = require('mongoose');

const webpageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  url: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  description: {
    type: String,
    default: '',
    maxlength: 500
  },
  favicon: {
    type: String,
    default: ''
  },
  screenshot: {
    type: String,
    default: ''
  },
  domain: {
    type: String,
    required: true,
    index: true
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
  weight: {
    type: Number,
    default: 10, // 默认权重
    min: 0
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  collectors: {
    type: Number,
    default: 0,
    min: 0
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  shares: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    default: 'active',
    enum: ['active', 'inactive', 'deleted']
  },
  creatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// 索引
webpageSchema.index({ url: 1 });
webpageSchema.index({ domain: 1 });
webpageSchema.index({ category: 1 });
webpageSchema.index({ tags: 1 });
webpageSchema.index({ weight: 1 });

module.exports = mongoose.model('WebPage', webpageSchema);