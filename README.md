# 网页扭蛋机后端服务

## 项目概述

网页扭蛋机后端服务是基于Node.js和Express框架构建的RESTful API服务，为微信小程序前端提供完整的后端支持。服务采用MongoDB作为主数据库，Redis作为缓存层，实现了用户管理、扭蛋机核心功能、智能推荐系统、收藏管理、社交互动等核心功能。

## 技术栈

- **框架**: Node.js + Express
- **数据库**: MongoDB
- **缓存**: Redis
- **认证**: JWT + 微信OAuth2.0
- **部署**: Docker + PM2
- **日志**: Winston
- **测试**: Jest + Supertest

## 目录结构

```
src/
├── app.js                 # 应用入口
├── config/                # 配置文件
├── controllers/           # 控制器层
├── services/              # 业务逻辑层
├── models/                # 数据模型层
├── middleware/            # 中间件
├── utils/                 # 工具函数
├── routes/                # 路由定义
└── logs/                  # 日志文件
```

## 核心功能

### 1. 用户认证系统
- 微信OAuth2.0登录集成
- JWT Token认证机制
- 用户信息管理

### 2. 扭蛋机核心功能
- 智能网址池构建
- 加权随机抽取算法
- 抽取次数管理
- 抽取记录统计

### 3. 智能推荐系统
- 用户画像构建
- 协同过滤推荐
- 内容推荐算法
- 热门推荐算法
- 混合推荐策略

### 4. 收藏管理系统
- 网址收藏与管理
- 收藏标签分类
- 收藏搜索功能

### 5. 社交互动系统
- 关注/粉丝关系管理
- 动态流展示
- 评论系统
- 点赞功能

## API文档

详细的API文档请参考[接口文档](docs/api.md)。

## 部署指南

### 环境要求
- Node.js >= 16.0.0
- MongoDB >= 4.4
- Redis >= 6.0

### 本地开发

1. 克隆项目
```bash
git clone <repository-url>
cd gacha-machine-backend
```

2. 安装依赖
```bash
npm install
```

3. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件配置相关参数
```

4. 启动服务
```bash
npm run dev
```

### 生产部署

1. 构建项目
```bash
npm run build
```

2. 启动服务
```bash
npm start
```

或使用PM2部署：
```bash
npm run deploy
```

### Docker部署

使用Docker Compose一键部署（包含MongoDB和Redis）：

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f app
```

单独构建并运行应用容器：

```bash
# 构建镜像
docker build -t gacha-machine-backend .

# 运行容器（需要单独提供MongoDB和Redis服务）
docker run -p 3000:3000 --env-file .env gacha-machine-backend
```

## 腾讯云部署优化

针对腾讯云Ubuntu服务器的优化建议：

1. **系统优化**：
   - 使用Nginx作为反向代理
   - 配置SSL证书启用HTTPS
   - 设置防火墙规则

2. **性能优化**：
   - 使用PM2进行进程管理
   - 配置Redis缓存策略
   - 启用Gzip压缩

3. **监控与日志**：
   - 集成腾讯云监控服务
   - 配置日志轮转
   - 设置告警机制

## 测试

运行单元测试：
```bash
npm test
```

运行测试并监听文件变化：
```bash
npm run test:watch
```

## 贡献指南

欢迎提交Issue和Pull Request！

## 许可证

MIT License