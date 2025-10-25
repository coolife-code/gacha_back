const gachaService = require('../services/gacha.service');

class GachaController {
  // 执行扭蛋抽取
  async draw(req, res) {
    try {
      const userId = req.user.id;
      
      // 执行抽取
      const result = await gachaService.draw(userId);
      
      // 获取最新统计数据
      const stats = await gachaService.getDrawStats(userId);
      
      res.json({
        code: 0,
        message: 'success',
        data: {
          url: result.url,
          stats
        }
      });
    } catch (error) {
      let code = 10005;
      let message = error.message;
      
      // 根据错误类型返回不同的错误码
      if (message.includes('次数已达上限')) {
        code = 20001;
      } else if (message.includes('网址池为空')) {
        code = 20002;
      }
      
      res.status(400).json({
        code,
        message
      });
    }
  }
  
  // 获取抽取历史记录
  async getDrawHistory(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      
      const history = await gachaService.getDrawHistory(userId, parseInt(page), parseInt(limit));
      
      res.json({
        code: 0,
        message: 'success',
        data: history
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
  
  // 获取当前抽取状态
  async getDrawStatus(req, res) {
    try {
      const userId = req.user.id;
      const status = await gachaService.getDrawStatus(userId);
      
      res.json({
        code: 0,
        message: 'success',
        data: status
      });
    } catch (error) {
      res.status(500).json({
        code: 10005,
        message: error.message
      });
    }
  }
}

module.exports = new GachaController();