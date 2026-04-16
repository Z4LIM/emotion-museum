# 情绪博物馆开发文档

本文档详细介绍了情绪博物馆项目的开发环境搭建、代码结构、开发流程和最佳实践，帮助开发人员快速上手项目。

## 目录

- [技术栈](#技术栈)
- [环境搭建](#环境搭建)
- [项目结构](#项目结构)
- [开发流程](#开发流程)
- [代码规范](#代码规范)
- [测试指南](#测试指南)
- [部署流程](#部署流程)
- [常见问题](#常见问题)

## 技术栈

### 后端

- **Node.js**: 18.0+
- **Express**: 4.18.2+
- **MongoDB**: 6.0+
- **Mongoose**: 7.6.3+
- **JWT**: 9.0.2+
- **bcryptjs**: 2.4.3+
- **express-rate-limit**: 6.11.2+
- **express-validator**: 7.0.1+
- **node-cache**: 5.1.2+

### 前端

- **React**: 18.2.0+
- **TypeScript**: 5.2.2+
- **Tailwind CSS**: 3.3.5+
- **Vite**: 4.4.5+

## 环境搭建

### 1. 安装 Node.js

- 访问 [Node.js 官网](https://nodejs.org/) 下载并安装 Node.js 18.0 或更高版本
- 验证安装：
  ```bash
  node -v
  npm -v
  ```

### 2. 安装 MongoDB

#### 本地安装

- 访问 [MongoDB 官网](https://www.mongodb.com/) 下载并安装 MongoDB 6.0 或更高版本
- 启动 MongoDB 服务

#### 使用 MongoDB Atlas

- 注册 [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 账号
- 创建集群并获取连接字符串

### 3. 克隆项目

```bash
git clone https://github.com/your-username/emotion-museum.git
cd emotion-museum
```

### 4. 安装依赖

```bash
npm install
```

### 5. 配置环境变量

创建 `.env` 文件，添加以下配置：

```env
# MongoDB 连接字符串
MONGODB_URI=mongodb://localhost:27017/emotion-museum
# 或使用 MongoDB Atlas
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/emotion-museum?retryWrites=true&w=majority

# JWT 密钥
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=30d

# 前端 URL
FRONTEND_URL=http://localhost:3000

# 端口
PORT=5000

# 环境
NODE_ENV=development
```

### 6. 启动开发服务器

```bash
# 启动后端服务器
npm run server

# 启动前端开发服务器（在另一个终端）
cd emotion-input-app
npm run dev
```

后端服务将运行在 http://localhost:5000，前端服务将运行在 http://localhost:3000。

## 项目结构

### 后端结构

```
├── config/
│   └── db.js          # MongoDB 连接配置
├── server/
│   ├── models/        # 数据模型
│   │   ├── User.js    # 用户模型
│   │   └── Letter.js  # 信笺模型
│   ├── routes/        # API 路由
│   │   ├── auth.js    # 认证相关路由
│   │   ├── letters.js # 信笺相关路由
│   │   └── nft.js     # NFT 相关路由
│   ├── utils/         # 工具函数
│   │   └── retry.js   # 重试机制
│   └── index.js       # 后端服务入口
├── app.js             # 主应用文件
├── package.json       # 项目配置和依赖
├── .env               # 环境变量配置
└── README.md          # 项目说明
```

### 前端结构

```
emotion-input-app/
├── src/
│   ├── components/    # 组件
│   ├── pages/         # 页面
│   ├── services/      # API 服务
│   ├── hooks/         # 自定义 hooks
│   ├── contexts/      # 上下文
│   ├── utils/         # 工具函数
│   ├── App.tsx        # 应用入口
│   ├── main.tsx       # 主入口
│   └── index.css      # 全局样式
├── public/            # 静态资源
├── index.html         # HTML 模板
├── package.json       # 项目配置和依赖
└── vite.config.ts     # Vite 配置
```

## 开发流程

### 1. 创建分支

```bash
# 从 main 创建新分支
git checkout -b feature/your-feature-name
# 或者
git checkout -b fix/your-bug-fix
```

### 2. 开发

- 遵循 [代码规范](#代码规范)
- 编写必要的测试
- 确保所有测试通过

### 3. 提交更改

```bash
# 添加更改
git add .

# 提交（使用有意义的提交信息）
git commit -m "feat: add new feature"

# 推送到远程仓库
git push origin feature/your-feature-name
```

### 4. 创建 PR

- 在 GitHub 上创建 Pull Request
- 填写 PR 描述，包括功能说明、修改内容和相关 Issue
- 等待代码审查
- 根据审查意见进行修改
- 合并 PR

## 代码规范

### 1. Git 提交信息规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Type 类型**：
- `feat`: 新功能
- `fix`: 修复 Bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具相关

**示例**：
```
feat(auth): add email verification

Add email verification functionality for user registration
- Send verification email after registration
- Add verification status to user model
- Block login until email is verified

Closes #123
```

### 2. 代码风格

#### 后端（JavaScript）

- 使用 ES6+ 语法
- 使用 `const` 和 `let` 声明变量
- 使用箭头函数
- 使用模板字符串
- 使用解构赋值
- 使用 `async/await` 处理异步操作
- 函数和变量使用驼峰命名法
- 类名使用 Pascal 命名法
- 添加必要的注释

#### 前端（TypeScript）

- 使用 TypeScript 类型系统
- 组件使用 Pascal 命名法
- 函数和变量使用驼峰命名法
- 使用 React Hooks
- 使用 Tailwind CSS 进行样式设计
- 添加必要的类型注释

### 3. 代码质量

- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 运行测试确保代码质量
- 定期进行代码审查

## 测试指南

### 1. 单元测试

使用 Jest 进行单元测试：

```bash
# 运行单元测试
npm test
```

### 2. 集成测试

使用 Supertest 测试 API 接口：

```bash
# 运行集成测试
npm run test:integration
```

### 3. 端到端测试

使用 Cypress 进行端到端测试：

```bash
# 运行端到端测试
npm run test:e2e
```

## 部署流程

### 1. 构建前端

```bash
cd emotion-input-app
npm run build
```

### 2. 部署后端

- 可以部署到 Heroku、Vercel、AWS 等平台
- 确保设置了正确的环境变量
- 启动服务

### 3. 部署前端

- 可以部署到 Netlify、Vercel、GitHub Pages 等平台
- 确保配置了正确的 API 基础 URL

## 常见问题

### 1. MongoDB 连接失败

- 检查 MongoDB 服务是否运行
- 检查 MongoDB 连接字符串是否正确
- 检查网络连接

### 2. JWT 认证失败

- 检查 JWT 密钥是否正确
- 检查 token 是否过期
- 检查 token 是否被篡改

### 3. API 速率限制

- 系统实现了速率限制，避免频繁请求
- 如果遇到 429 错误，请稍后再试

### 4. 前端构建失败

- 检查依赖是否安装正确
- 检查 TypeScript 类型是否正确
- 检查代码是否符合 ESLint 规则

### 5. 信笺状态更新问题

- 系统每1分钟检查一次信笺状态
- 确保信笺的接收时间格式正确
- 检查 MongoDB 连接是否正常

## 开发工具推荐

### 编辑器

- **Visual Studio Code**: 推荐使用，支持 TypeScript、ESLint 和 Prettier
- **WebStorm**: 功能强大的 JavaScript/TypeScript IDE

### 浏览器插件

- **React Developer Tools**: 调试 React 应用
- **Redux DevTools**: 调试 Redux 状态
- **Postman**: 测试 API 接口
- **MongoDB Compass**: 管理 MongoDB 数据库

### 命令行工具

- **npm**: 包管理
- **git**: 版本控制
- **curl**: 测试 API 接口
- **mongo**: MongoDB 命令行工具

## 最佳实践

1. **代码组织**：将代码分为小的、可维护的模块
2. **错误处理**：使用 try/catch 处理异常，返回适当的错误信息
3. **安全**：使用 HTTPS，加密敏感数据，防止 SQL 注入和 XSS 攻击
4. **性能**：使用缓存，优化数据库查询，减少网络请求
5. **可扩展性**：设计灵活的架构，便于添加新功能
6. **文档**：保持代码和文档的同步更新
7. **测试**：编写全面的测试，确保代码质量
8. **协作**：使用 Git 分支和 PR 进行协作开发

## 联系我们

如果您在开发过程中遇到任何问题，请：

1. 查看本文档是否有相关解答
2. 查看项目的 GitHub Issues
3. 联系项目维护者

感谢您对情绪博物馆项目的贡献！