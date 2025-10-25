const axios = require('axios');
const { appId, appSecret, loginUrl } = require('../config/wechat');
const logger = require('./logger.util');

class WechatUtil {
  // 通过微信code获取用户信息
  async getWechatUserInfo(code) {
    try {
      const response = await axios.get(loginUrl, {
        params: {
          appid: appId,
          secret: appSecret,
          js_code: code,
          grant_type: 'authorization_code'
        }
      });
      
      const data = response.data;
      
      if (data.errcode) {
        throw new Error(`微信登录失败: ${data.errmsg}`);
      }
      
      return {
        openid: data.openid,
        unionid: data.unionid,
        session_key: data.session_key
      };
    } catch (error) {
      logger.error('获取微信用户信息失败:', error);
      throw new Error('获取微信用户信息失败');
    }
  }
  
  // 验证用户会话
  async verifySession(sessionKey, signature, rawData) {
    // TODO: 实现微信会话验证逻辑
    // 这里需要使用微信的加密算法验证用户数据
    return true;
  }
}

module.exports = new WechatUtil();