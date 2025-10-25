const express = require('express');
const app = express();

// 模拟微信登录接口
app.post('/api/v1/auth/login', (req, res) => {
  res.json({
    code: 0,
    message: 'success',
    data: {
      token: 'test-jwt-token',
      user: {
        id: 'test-user-id',
        nickname: '测试用户',
        avatar: 'https://example.com/avatar.png',
        isNewUser: true
      },
      stats: {
        dailyDrawCount: 0,
        remainingDraws: 5,
        totalDrawCount: 0,
        collectionCount: 0
      }
    }
  });
});

// 获取用户信息接口
app.get('/api/v1/user/info', (req, res) => {
  res.json({
    code: 0,
    message: 'success',
    data: {
      id: 'test-user-id',
      nickname: '测试用户',
      avatar: 'https://example.com/avatar.png',
      gender: 1,
      city: '北京',
      province: '北京',
      country: '中国',
      followersCount: 0,
      followingCount: 0,
      favoritesCount: 0,
      createdAt: '2025-10-25T00:00:00.000Z'
    }
  });
});

// 执行扭蛋抽取接口
app.post('/api/v1/gacha/draw', (req, res) => {
  const results = [
    {
      id: '1',
      title: 'GitHub - 代码托管平台',
      url: 'https://github.com',
      description: '全球最大的开源代码托管平台',
      favicon: 'https://github.com/favicon.ico',
      tags: ['编程', '开源', '代码'],
      collected: false
    },
    {
      id: '2',
      title: 'Stack Overflow',
      url: 'https://stackoverflow.com',
      description: '程序员问答社区',
      favicon: 'https://stackoverflow.com/favicon.ico',
      tags: ['问答', '技术', '编程'],
      collected: false
    },
    {
      id: '3',
      title: 'MDN Web Docs',
      url: 'https://developer.mozilla.org',
      description: 'Web技术文档和教程',
      favicon: 'https://developer.mozilla.org/favicon.ico',
      tags: ['文档', 'Web开发', '教程'],
      collected: false
    }
  ];

  const randomResult = results[Math.floor(Math.random() * results.length)];

  res.json({
    code: 0,
    message: 'success',
    data: {
      url: randomResult,
      stats: {
        dailyDrawCount: 1,
        remainingDraws: 4,
        totalDrawCount: 1
      }
    }
  });
});

// 获取收藏列表
app.get('/api/v1/collections', (req, res) => {
  res.json({
    code: 0,
    message: 'success',
    data: {
      list: [
        {
          id: '1',
          url: {
            id: '1',
            title: 'GitHub - 代码托管平台',
            url: 'https://github.com',
            description: '全球最大的开源代码托管平台',
            favicon: 'https://github.com/favicon.ico',
            tags: ['编程', '开源', '代码']
          },
          note: '常用的代码托管平台',
          tags: ['开发工具'],
          createdAt: '2025-10-25T00:00:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        limit: 20,
        total: 1
      }
    }
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`测试API服务器运行在端口 ${PORT}`);
});