const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collection.controller');

// 获取收藏列表
router.get('/', collectionController.getCollections);

// 添加收藏
router.post('/', collectionController.addCollection);

// 取消收藏
router.delete('/:urlId', collectionController.removeCollection);

// 检查收藏状态
router.post('/check', collectionController.checkCollectionStatus);

module.exports = router;