# 情绪博物馆 - 完整部署指南

本指南将帮助您完成情绪博物馆应用的完整部署，包括环境准备、应用部署、服务管理等内容。

## 目录

- [系统要求](#系统要求)
- [快速开始](#快速开始)
- [环境配置](#环境配置)
- [脚本使用说明](#脚本使用说明)
- [生产环境部署](#生产环境部署)
- [Docker 部署](#docker-部署)
- [常见问题](#常见问题)

---

## 系统要求

在开始部署之前，请确保您的系统满足以下要求：

### 硬件要求
- **CPU**: 2 核或以上
- **内存**: 4GB 或以上
- **磁盘空间**: 至少 10GB 可用空间

### 软件要求
- **操作系统**: Linux (推荐 Ubuntu 20.04+), macOS 10.15+, 或 Windows 10+ (WSL2)
- **Node.js**: 18.0 或更高版本
- **npm**: 8.0 或更高版本
- **MongoDB**: 6.0 或更高版本（或使用云数据库服务）
- **Git**: 最新版本（可选，用于代码拉取）

---

## 快速开始

### 使用一键启动脚本（推荐新手）

对于首次部署，我们提供了一键启动脚本，它会自动完成所有环境检查和配置：

```bash
# 克隆项目（如果还没有）
git clone <repository-url>
cd emotion-museum

# 运行一键启动脚本
./scripts/setup.sh
```

一键启动脚本会自动完成以下工作：
1. 检查 Node.js 和 npm 版本
2. 检查 MongoDB 状态
3. 检查端口占用情况
4. 安装项目依赖
5. 创建并配置环境变量文件
6. 生成随机安全密钥
7. 启动应用服务

### 手动快速开始

如果您希望手动控制每个步骤，可以按以下顺序执行：

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量模板
cp .env.example .env

# 3. 编辑 .env 文件，填入您的配置
nano .env  # 或使用您喜欢的编辑器

# 4. 构建应用
./scripts/build.sh

# 5. 启动服务
./scripts/start.sh --daemon
```

---

## 环境配置

### 环境变量说明

`.env` 文件包含应用的所有配置项。以下是详细说明：

#### 服务器配置
```env
PORT=5000                    # 后端服务端口
FRONTEND_URL=http://localhost:3000  # 前端地址（用于CORS）
NODE_ENV=development         # 运行环境：development 或 production
```

#### 数据库配置
```env
MONGO_URI=mongodb://localhost:27017/emotion-museum  # MongoDB连接字符串
DB_CONNECTION_TIMEOUT=30000  # 数据库连接超时（毫秒）
```

#### JWT 认证配置
```env
JWT_SECRET=your-strong-jwt-secret-key  # JWT签名密钥（请使用强随机密钥）
JWT_EXPIRES_IN=24h                     # JWT过期时间
```

#### 加密配置
```env
ENCRYPTION_KEY=your-encryption-key-here  # 数据加密密钥（至少32字符）
```

#### Web3 / NFT 配置
```env
PRIVATE_KEY=0x...                    # 以太坊钱包私钥
RPC_URL=https://rpc.testnet.example.com  # RPC节点URL
CONTRACT_ADDRESS=0x...               # 智能合约地址
CHAIN_ID=5                           # 链ID（5=Goerli, 80001=Mumbai）
```

#### IPFS 配置
```env
IPFS_API_URL=https://ipfs.infura.io:5001/api/v0  # IPFS API地址
IPFS_GATEWAY_URL=https://ipfs.io/ipfs             # IPFS网关地址
```

#### Pinata 配置
```env
PINATA_API_KEY=your-pinata-api-key      # Pinata API Key
PINATA_API_SECRET=your-pinata-api-secret  # Pinata API Secret
PINATA_JWT=your-pinata-jwt-token        # Pinata JWT（可选）
```

#### WalletConnect 配置
```env
WALLETCONNECT_PROJECT_ID=your-walletconnect-project-id
```

#### 日志配置
```env
LOG_LEVEL=info              # 日志级别：debug, info, warn, error
LOG_FILE=./logs/app.log     # 日志文件路径
```

#### 缓存配置
```env
CACHE_TTL=300  # 缓存过期时间（秒）
```

#### 速率限制配置
```env
RATE_LIMIT_WINDOW=900000  # 速率限制时间窗口（毫秒，默认15分钟）
RATE_LIMIT_MAX=100        # 每个IP的最大请求数
```

### 生成安全密钥

生产环境中，请确保使用强随机密钥。您可以使用以下方法生成：

```bash
# 生成 JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 生成 ENCRYPTION_KEY
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 脚本使用说明

我们提供了一套完整的脚本来管理应用的生命周期。所有脚本都位于 `scripts/` 目录下。

### 1. 一键启动脚本 (setup.sh)

集成了环境检查、依赖安装、配置生成和服务启动的完整流程。

```bash
# 交互式启动
./scripts/setup.sh

# 全自动模式（跳过所有提示）
./scripts/setup.sh --yes

# 构建后后台启动
./scripts/setup.sh --build --daemon

# 查看帮助
./scripts/setup.sh --help
```

**选项说明：**
- `-h, --help`: 显示帮助信息
- `-s, --skip-checks`: 跳过环境检查
- `-b, --build`: 启动前构建应用
- `-d, --daemon`: 后台运行
- `-y, --yes`: 自动确认所有提示

### 2. 构建脚本 (build.sh)

用于构建前端和后端应用。

```bash
# 构建全部
./scripts/build.sh

# 清理后构建
./scripts/build.sh --clean

# 仅构建前端
./scripts/build.sh --frontend

# 仅构建后端
./scripts/build.sh --backend

# 生产环境构建
./scripts/build.sh --production

# 查看帮助
./scripts/build.sh --help
```

**选项说明：**
- `-h, --help`: 显示帮助信息
- `-c, --clean`: 构建前清理旧文件
- `-f, --frontend`: 仅构建前端
- `-b, --backend`: 仅构建后端
- `-a, --all`: 构建全部（默认）
- `-p, --production`: 生产环境构建

### 3. 启动脚本 (start.sh)

用于启动后端和前端服务。

```bash
# 前台启动全部服务
./scripts/start.sh

# 后台启动全部服务
./scripts/start.sh --daemon

# 仅启动后端
./scripts/start.sh --server

# 仅启动前端
./scripts/start.sh --client

# 后台启动并等待服务就绪
./scripts/start.sh --daemon --wait

# 查看帮助
./scripts/start.sh --help
```

**选项说明：**
- `-h, --help`: 显示帮助信息
- `-s, --server`: 仅启动后端服务器
- `-c, --client`: 仅启动前端客户端
- `-a, --all`: 启动全部服务（默认）
- `-d, --daemon`: 后台运行
- `-w, --wait`: 等待服务启动完成

**服务地址：**
- 后端 API: http://localhost:5000
- 前端界面: http://localhost:5173

### 4. 停止脚本 (stop.sh)

用于停止后端和前端服务。

```bash
# 停止全部服务
./scripts/stop.sh

# 仅停止后端
./scripts/stop.sh --server

# 仅停止前端
./scripts/stop.sh --client

# 强制停止
./scripts/stop.sh --force

# 查看帮助
./scripts/stop.sh --help
```

**选项说明：**
- `-h, --help`: 显示帮助信息
- `-s, --server`: 仅停止后端服务器
- `-c, --client`: 仅停止前端客户端
- `-a, --all`: 停止全部服务（默认）
- `-f, --force`: 强制停止

### 5. 重启脚本 (restart.sh)

用于重启后端和前端服务。

```bash
# 重启全部服务
./scripts/restart.sh

# 仅重启后端
./scripts/restart.sh --server

# 仅重启前端
./scripts/restart.sh --client

# 重启前重新构建
./scripts/restart.sh --build

# 后台重启
./scripts/restart.sh --daemon

# 查看帮助
./scripts/restart.sh --help
```

**选项说明：**
- `-h, --help`: 显示帮助信息
- `-s, --server`: 仅重启后端服务器
- `-c, --client`: 仅重启前端客户端
- `-a, --all`: 重启全部服务（默认）
- `-d, --daemon`: 后台运行
- `-b, --build`: 重启前重新构建

### 6. 部署脚本 (deploy.sh)

用于将应用部署到生产环境。

```bash
# 基础部署（仅拉取代码）
./scripts/deploy.sh

# 完整部署（检查+停止+构建+重启）
./scripts/deploy.sh --full

# 自定义部署流程
./scripts/deploy.sh --check --stop --build --restart

# 查看帮助
./scripts/deploy.sh --help
```

**选项说明：**
- `-h, --help`: 显示帮助信息
- `-b, --build`: 部署前构建应用
- `-s, --stop`: 部署前停止服务
- `-r, --restart`: 部署后重启服务
- `-c, --check`: 部署前检查环境
- `-f, --full`: 完整部署（构建+停止+检查+重启）

---

## 生产环境部署

### 1. 准备工作

#### 1.1 服务器安全配置
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 配置防火墙
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# 创建专用用户
sudo adduser deploy
sudo usermod -aG sudo deploy
```

#### 1.2 安装 Node.js
```bash
# 使用 NVM 安装 Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
```

#### 1.3 安装 MongoDB（或使用云服务）
```bash
# 安装 MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

或者使用 MongoDB Atlas 等云数据库服务。

### 2. 部署应用

```bash
# 切换到 deploy 用户
su - deploy

# 克隆代码
git clone <repository-url>
cd emotion-museum

# 使用一键部署脚本
./scripts/deploy.sh --full
```

### 3. 配置 Nginx 反向代理

```bash
# 安装 Nginx
sudo apt install -y nginx

# 创建配置文件
sudo nano /etc/nginx/sites-available/emotion-museum
```

添加以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /home/deploy/emotion-museum/dist;
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket 支持
    location /socket.io {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

启用配置：

```bash
# 启用站点
sudo ln -s /etc/nginx/sites-available/emotion-museum /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 4. 配置 SSL 证书（使用 Let's Encrypt）

```bash
# 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

### 5. 使用 PM2 管理进程

```bash
# 安装 PM2
npm install -g pm2

# 创建 ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'emotion-museum-server',
    script: './server/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
}
EOF

# 启动应用
pm2 start ecosystem.config.js

# 设置开机自启
pm2 startup
pm2 save
```

---

## Docker 部署

### 使用 Docker Compose（推荐）

项目已提供 `docker-compose.yml` 文件，可以一键启动所有服务。

```bash
# 复制环境变量
cp .env.docker.example .env

# 编辑 .env 文件，配置您的设置

# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 单独构建 Docker 镜像

```bash
# 构建后端镜像
docker build -f Dockerfile.backend -t emotion-museum-backend .

# 构建前端镜像
docker build -f Dockerfile.frontend -t emotion-museum-frontend .

# 运行后端容器
docker run -d -p 5000:5000 --env-file .env emotion-museum-backend

# 运行前端容器
docker run -d -p 3000:80 emotion-museum-frontend
```

---

## 常见问题

### Q: 端口被占用怎么办？

A: 使用停止脚本释放端口，或修改 `.env` 文件中的端口配置：

```bash
# 停止占用端口的进程
./scripts/stop.sh --force
```

### Q: 如何查看服务日志？

A: 日志文件位于 `logs/` 目录下：

```bash
# 查看后端日志
tail -f logs/server.log

# 查看前端日志
tail -f logs/client.log

# 使用 PM2 查看（如果使用 PM2）
pm2 logs
```

### Q: MongoDB 连接失败？

A: 检查以下几点：
1. MongoDB 服务是否正在运行
2. `.env` 文件中的 `MONGO_URI` 是否正确
3. 防火墙是否允许数据库连接

```bash
# 检查 MongoDB 状态
sudo systemctl status mongod

# 测试连接
mongo mongodb://localhost:27017/emotion-museum
```

### Q: 如何更新应用？

A: 使用部署脚本：

```bash
# 完整更新流程
./scripts/deploy.sh --full
```

### Q: 环境变量修改后不生效？

A: 需要重启服务：

```bash
./scripts/restart.sh
```

### Q: 如何备份数据？

A: 备份 MongoDB 数据库：

```bash
# 创建备份
mongodump --uri="mongodb://localhost:27017/emotion-museum" --out=./backups/$(date +%Y%m%d)

# 恢复备份
mongorestore --uri="mongodb://localhost:27017/emotion-museum" ./backups/20240101/emotion-museum
```

---

## 附录

### 目录结构
```
emotion-museum/
├── scripts/              # 部署和管理脚本
│   ├── setup.sh         # 一键启动脚本
│   ├── build.sh         # 构建脚本
│   ├── start.sh         # 启动脚本
│   ├── stop.sh          # 停止脚本
│   ├── restart.sh       # 重启脚本
│   └── deploy.sh        # 部署脚本
├── server/              # 后端代码
├── src/                 # 前端代码
├── config/              # 配置文件
├── models/              # 数据模型
├── logs/                # 日志文件（自动创建）
├── pids/                # PID 文件（自动创建）
├── backups/             # 备份文件（自动创建）
├── .env                 # 环境变量（需要创建）
├── .env.example         # 环境变量模板
└── package.json         # 项目依赖
```

### 更多资源
- [README.md](README.md) - 项目概述
- [API.md](API.md) - API 文档
- [USER_GUIDE.md](USER_GUIDE.md) - 用户使用指南
- [DEVELOPMENT.md](DEVELOPMENT.md) - 开发指南
- [CONTRIBUTING.md](CONTRIBUTING.md) - 贡献指南

---

## 获取帮助

如果您在部署过程中遇到问题：

1. 查看本文档的[常见问题](#常见问题)部分
2. 检查日志文件获取详细错误信息
3. 在 GitHub 上创建 Issue
4. 联系项目维护者

祝您部署顺利！🎉
