FROM node:16-alpine

WORKDIR /app

# 复制package文件
COPY package*.json ./

# 安装生产依赖
RUN npm install --production

# 复制应用代码
COPY . .

# 创建日志目录
RUN mkdir -p logs

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["npm", "start"]