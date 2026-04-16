# 情绪博物馆

情绪博物馆是一个允许用户创建、发送和接收时间胶囊信笺的平台，用户可以将自己的情绪和想法写入信笺，并设置未来的接收时间。系统还支持将情绪转化为 NFT 数字艺术品。

## 项目结构

- **后端**: 使用 Node.js + Express + MongoDB 构建，提供 API 接口
- **前端**: 使用 React + TypeScript + Tailwind CSS 构建，提供用户界面

## 功能特性

- **时间胶囊信笺**: 创建带有未来接收时间的信笺
- **情绪管理**: 记录和管理个人情绪
- **NFT 铸造**: 将情绪转化为数字艺术品
- **安全认证**: 使用 JWT 进行身份验证
- **请求速率限制**: 防止恶意请求
- **缓存机制**: 提高系统性能
- **安全防护**: 防止 XSS、CSRF 等攻击

## 技术栈

### 后端

- **Node.js**: 18.0+
- **Express**: 4.18.2+
- **MongoDB**: 6.0+
- **Mongoose**: 7.6.3+
- **JWT**: 9.0.3+
- **bcryptjs**: 2.4.3+
- **express-rate-limit**: 8.3.2+
- **express-validator**: 7.3.2+
- **node-cache**: 5.1.2+
- **Web3**: 4.16.0+
- **IPFS**: 60.0.1+
- **Pinata**: 2.1.0+

### 前端

- **React**: 18.2.0+
- **TypeScript**: 5.2.2+
- **Tailwind CSS**: 3.3.5+
- **Vite**: 4.4.5+
- **React Router**: 6.18.0+
- **Zustand**: 5.0.12+

## 目录结构

```
├── config/              # 配置文件
│   └── db.js           # MongoDB 连接配置
├── server/              # 后端代码
│   └── index.js        # 后端服务入口
├── middleware/          # 中间件
│   └── auth.js         # 认证中间件
├── models/              # 数据模型
│   └── User.js         # 用户模型
├── src/                 # 前端代码
│   ├── App.tsx         # 前端应用入口
│   ├── main.tsx        # 前端主文件
│   └── index.css       # 全局样式
├── emotion-input-app/   # 前端子应用
├── react-native-typescript-app/ # React Native 应用
├── app.js              # 主应用文件
├── package.json        # 项目依赖
├── .env                # 环境变量配置
├── README.md           # 项目说明
├── API.md              # API 文档
├── USER_GUIDE.md       # 用户使用指南
├── DEVELOPMENT.md      # 开发文档
└── CONTRIBUTING.md     # 贡献指南
```

## 安装和运行

### 1. 安装依赖

```bash
# 安装项目依赖
npm install
```

### 2. 配置环境变量

创建 `.env` 文件，添加以下配置：

```env
# 服务器配置
PORT=3001

# 数据库配置
MONGO_URI=mongodb://localhost:27017/user-auth-app

# JWT配置
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h

# 加密配置
ENCRYPTION_KEY=your-encryption-key-here

# IPFS配置
IPFS_API_URL=http://localhost:5001

# Pinata配置
PINATA_API_KEY=your-pinata-api-key
PINATA_API_SECRET=your-pinata-api-secret

# Web3配置
WEB3_PROVIDER_URL=https://mainnet.infura.io/v3/your-infura-project-id
```

### 3. 启动服务

```bash
# 同时启动后端和前端服务
npm run dev

# 单独启动后端服务
npm run server

# 单独启动前端服务
npm run client
```

- 后端服务将运行在 http://localhost:3001
- 前端服务将运行在 http://localhost:5173

## API 文档

详细的 API 文档请参考 [API.md](API.md) 文件，包括：

- **认证接口**: 注册、登录
- **信笺接口**: 创建、查看、回复信笺
- **NFT 接口**: 铸造、批量铸造、跟踪交易状态

## 用户使用指南

详细的用户使用指南请参考 [USER_GUIDE.md](USER_GUIDE.md) 文件，包括：

- **注册与登录**: 如何创建账号和登录系统
- **信笺功能**: 如何创建、查看和回复信笺
- **NFT 功能**: 如何铸造和管理 NFT
- **常见问题**: 常见问题的解答

## 开发指南

详细的开发指南请参考 [DEVELOPMENT.md](DEVELOPMENT.md) 文件，包括：

- **环境搭建**: 如何搭建开发环境
- **代码结构**: 项目的代码结构
- **开发流程**: 如何进行开发
- **代码规范**: 代码风格和规范
- **测试指南**: 如何进行测试
- **部署流程**: 如何部署项目

## 贡献指南

详细的贡献指南请参考 [CONTRIBUTING.md](CONTRIBUTING.md) 文件，包括：

- **行为准则**: 社区行为准则
- **如何贡献**: 如何报告 Bug 和提出功能建议
- **开发流程**: 贡献代码的流程
- **代码规范**: 代码风格和规范
- **提交 PR**: 如何提交 Pull Request
- **代码审查**: 代码审查的流程

## 许可证

本项目使用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

## 联系方式

如果您有任何问题或建议，请：

- 在 GitHub 上创建 Issue
- 查看项目文档
- 联系项目维护者

感谢您对情绪博物馆项目的关注和支持！
