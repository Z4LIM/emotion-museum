# 情绪博物馆贡献指南

感谢你对情绪博物馆项目的关注！我们欢迎任何形式的贡献，包括但不限于代码、文档、测试和建议。

## 📋 目录

- [行为准则](#行为准则)
- [如何贡献](#如何贡献)
- [开发环境搭建](#开发环境搭建)
- [开发流程](#开发流程)
- [代码规范](#代码规范)
- [测试指南](#测试指南)
- [提交PR](#提交pr)
- [代码审查](#代码审查)
- [发布流程](#发布流程)
- [社区](#社区)
- [获得帮助](#获得帮助)

## 行为准则

### 我们的承诺

为了营造开放和友好的环境，我们作为贡献者和维护者承诺：
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 关注对社区最有利的事情
- 对其他社区成员表示同理心
- 保持专业和友善的态度

### 我们的标准

有助于创造积极环境的行为包括：
- 使用欢迎和包容的语言
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 专注于对社区最有利的事情
- 对其他社区成员表示同理心

不可接受的行为包括：
- 使用性化的语言或图像
- 恶意评论或人身攻击
- 公开或私下骚扰
- 未经许可发布他人的私人信息
- 其他不专业或不恰当的行为

### 执行

项目维护者有责任澄清行为标准，并应采取适当和公平的纠正措施来应对任何不符合这些标准的行为。

维护者有权和责任删除、编辑或拒绝评论、提交、代码、wiki 编辑、问题和其他不符合本行为准则的贡献。

## 如何贡献

### 报告 Bug

在报告 Bug 之前，请先搜索 [Issues](https://github.com/your-username/emotion-museum/issues)，确认是否已有类似问题。

如果没有找到相关问题，请创建一个新 Issue，并包含以下信息：
- 清晰的标题和描述
- 复现步骤（详细的步骤，以便他人能够复现）
- 预期行为和实际行为
- 截图或错误信息（如果适用）
- 环境信息（浏览器、操作系统、Node.js 版本等）
- 可能的解决方案（如果有）

### 提出功能建议

我们欢迎新功能建议！在创建 Issue 之前，请先：
- 搜索现有 Issues，看看是否已经有人提出过类似建议
- 思考这个功能是否符合项目的核心愿景

功能建议应包含：
- 功能的清晰描述
- 解决的问题
- 可能的实现方案
- 替代方案（如果有）
- 该功能对其他用户的价值

### 贡献代码

请参考下方的 [开发环境搭建](#开发环境搭建)、[开发流程](#开发流程) 和 [提交PR](#提交pr) 部分。

### 改进文档

文档是项目的重要组成部分，我们欢迎对文档的改进：
- 修正拼写和语法错误
- 改进文档的清晰度和可读性
- 添加缺失的文档
- 更新过时的文档

## 开发环境搭建

### 1. 安装必要的工具

- **Node.js**: 18.0+（推荐使用 nvm 管理 Node.js 版本）
- **MongoDB**: 6.0+（本地安装或使用 MongoDB Atlas）
- **Git**: 版本控制
- **编辑器**: Visual Studio Code（推荐）或其他编辑器

### 2. 克隆项目

```bash
# Fork 项目（在 GitHub 上）

# 克隆你的 Fork
git clone https://github.com/YOUR_USERNAME/emotion-museum.git
cd emotion-museum

# 添加上游仓库
git remote add upstream https://github.com/original-owner/emotion-museum.git
```

### 3. 安装依赖

```bash
# 安装后端依赖
npm install

# 安装前端依赖
cd emotion-input-app
npm install
cd ..
```

### 4. 配置环境变量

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

### 5. 启动开发服务器

```bash
# 启动后端服务器（在一个终端）
npm run server

# 启动前端开发服务器（在另一个终端）
cd emotion-input-app
npm run dev
```

后端服务将运行在 http://localhost:5000，前端服务将运行在 http://localhost:3000。

## 开发流程

### 1. 同步上游代码

```bash
# 切换到 main 分支
git checkout main

# 拉取上游最新代码
git pull upstream main

# 推送到你的 Fork
git push origin main
```

### 2. 创建分支

```bash
# 从 main 创建新分支
git checkout -b feature/your-feature-name
# 或者
git checkout -b fix/your-bug-fix
```

分支命名规范：
- 功能分支：`feature/feature-name`
- 修复分支：`fix/bug-name`
- 文档分支：`docs/documentation-update`
- 重构分支：`refactor/code-refactoring`

### 3. 开发

- 遵循 [代码规范](#代码规范)
- 编写必要的测试
- 确保所有测试通过
- 保持代码的清晰和可维护性

### 4. 提交更改

```bash
# 添加更改
git add .

# 提交（使用有意义的提交信息）
git commit -m "feat: add new feature"

# 推送到你的 Fork
git push origin feature/your-feature-name
```

## 代码规范

### 1. Git 提交信息规范

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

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

**Scope 范围**：
- 模块名称（如 `auth`, `letters`, `nft` 等）
- 功能名称（如 `emotion-input`, `user-profile` 等）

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
- 遵循 ESLint 规则

#### 前端（TypeScript）

- 使用 TypeScript 类型系统
- 组件使用 Pascal 命名法
- 函数和变量使用驼峰命名法
- 使用 React Hooks
- 使用 Tailwind CSS 进行样式设计
- 添加必要的类型注释
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码

### 3. 代码质量

- 运行 `npm run lint` 检查代码质量
- 运行 `npm run format` 格式化代码
- 确保代码符合项目的代码规范
- 避免使用过时的 API 和库
- 保持代码的简洁和可维护性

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

### 4. 测试要求

- 为新功能添加单元测试
- 为修复的 Bug 添加回归测试
- 确保所有测试通过
- 保持测试的简洁和有效

## 提交 PR

### 1. 准备 PR

- 确保你的分支是最新的：
  ```bash
  git checkout main
  git pull upstream main
  git checkout feature/your-feature-name
  git rebase main
  ```
- 运行测试确保代码质量：
  ```bash
  npm test
  npm run lint
  ```
- 确保代码符合项目规范
- 更新相关文档（如果需要）

### 2. 创建 PR

- 在 GitHub 上创建 Pull Request
- 选择你的分支和目标分支（通常是 main）
- 填写 PR 描述，使用提供的模板
- 添加相关的 Issue 链接
- 添加上下文信息，如截图、测试结果等

### 3. PR 描述模板

```markdown
## 描述

简要描述这个 PR 做了什么。

## 类型

- [ ] Bug 修复
- [ ] 新功能
- [ ] 重构
- [ ] 文档更新
- [ ] 其他（请描述）

## 相关 Issue

Closes #xxx

## 变更内容

- 列出主要的变更内容
- 说明变更的原因和影响

## 截图（如果适用）

## 测试

- [ ] 单元测试
- [ ] 集成测试
- [ ] 端到端测试
- [ ] 手动测试

## 检查清单

- [ ] 我已阅读贡献指南
- [ ] 代码遵循项目规范
- [ ] 已添加必要的测试
- [ ] 所有测试通过
- [ ] 已更新相关文档
- [ ] PR 描述清晰完整
```

## 代码审查

### 1. 审查流程

- 维护者会定期审查 PR
- 审查者可能会提出问题或建议
- 贡献者需要根据审查意见进行修改
- 一旦 PR 通过审查，维护者会合并它

### 2. 审查标准

- 代码质量和可维护性
- 功能的正确性和完整性
- 测试覆盖度
- 文档的完整性
- 代码风格和规范

### 3. 响应审查

- 及时响应审查意见
- 进行必要的修改
- 解释你的设计决策
- 保持专业和友善的态度

## 发布流程

### 1. 版本号规范

我们使用 [Semantic Versioning](https://semver.org/) 规范：
- `MAJOR.MINOR.PATCH`
- `MAJOR`: 不兼容的 API 变更
- `MINOR`: 向后兼容的新功能
- `PATCH`: 向后兼容的 bug 修复

### 2. 发布步骤

- 更新版本号
- 更新 CHANGELOG.md
- 运行测试确保代码质量
- 构建前端和后端
- 部署到生产环境
- 创建发布标签

## 社区

- 加入我们的 Discord 社区（待开放）
- 关注项目更新
- 帮助回答 Issues 中的问题
- 参与项目讨论
- 分享项目给其他开发者

## 获得帮助

如果你在贡献过程中需要帮助，可以：
- 创建一个带有 `question` 标签的 Issue
- 在 Discussions 中提问
- 联系项目维护者
- 查看 [开发文档](DEVELOPMENT.md) 获取更多信息

## 贡献者协议

通过向本项目贡献代码，你同意：
- 你的贡献将在 MIT 许可证下发布
- 你有权提交这些代码，并且它们不侵犯任何第三方的权利
- 维护者有权修改和调整你的贡献

## 致谢

我们感谢所有贡献者的努力和支持！每一个贡献，无论大小，都对项目的发展至关重要。

再次感谢你的贡献！❤️
