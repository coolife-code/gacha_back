const mongoose = require('mongoose');

const drawRecordSchema = new mongoose.Schema({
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
  urlInfo: {
    title: String,
    url: String,
    description: String,
    favicon: String,
    tags: [String]
  },
  drawType: {
    type: String,
    default: 'free',
    enum: ['free', 'vip']
  },
  cost: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true
});

// 索引
drawRecordSchema.index({ userId: 1, createdAt: -1 });
drawRecordSchema.index({ urlId: 1 });

module.exports = mongoose.model('DrawRecord', drawRecordSchema);