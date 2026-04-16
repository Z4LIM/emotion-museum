# GitHub 仓库完整部署指南

本指南将帮助您将情绪博物馆项目部署到 GitHub 仓库，并配置自动 CI/CD 和 GitHub Pages 部署。

## 目录

- [前置准备](#前置准备)
- [快速开始](#快速开始)
- [详细部署步骤](#详细部署步骤)
- [GitHub Pages 配置](#github-pages-配置)
- [CI/CD 工作流说明](#cicd-工作流说明)
- [部署脚本使用](#部署脚本使用)
- [常见问题](#常见问题)

## 前置准备

在开始之前，请确保您已准备好以下内容：

1. **GitHub 账户** - 如果没有，请先注册 [GitHub](https://github.com)
2. **Git** - 确保已在本地安装 Git
3. **Node.js** - 项目需要 Node.js 20.x 或更高版本
4. **GitHub CLI (可选)** - 推荐安装，用于简化仓库创建
   - 下载地址：https://cli.github.com/

### 验证环境

运行以下命令验证环境：

```bash
git --version
node --version
npm --version
gh --version  # 可选
```

## 快速开始

### 使用一键部署（推荐）

如果您已安装 GitHub CLI，可以使用一键部署：

```bash
npm run github:full -- emotion-museum
```

### 手动快速部署

1. 初始化 Git 仓库：
```bash
npm run github:init
```

2. 创建 GitHub 仓库（需先在 GitHub 手动创建）：
```bash
git remote add origin https://github.com/你的用户名/emotion-museum.git
npm run github:push
```

3. 配置 GitHub Pages（在仓库设置中完成）
4. 触发自动部署

## 详细部署步骤

### 第一步：初始化 Git 仓库

1. 进入项目根目录
2. 初始化 Git 仓库：

```bash
npm run github:init
```

或手动执行：

```bash
git init
git add .
git commit -m "Initial commit"
```

### 第二步：创建 GitHub 仓库

#### 方式一：使用 GitHub CLI（推荐）

```bash
npm run github:create -- emotion-museum
```

#### 方式二：手动创建

1. 访问 https://github.com/new
2. 填写仓库信息：
   - Repository name: `emotion-museum`
   - Description: `情绪博物馆 - 时间胶囊信笺平台`
   - 选择 Public 或 Private
   - 不初始化 README、.gitignore 或 LICENSE
3. 点击 "Create repository"
4. 关联本地仓库：

```bash
git remote add origin https://github.com/你的用户名/emotion-museum.git
git branch -M main
```

### 第三步：推送到 GitHub

```bash
npm run github:push
```

或手动执行：

```bash
git push -u origin main
```

### 第四步：配置仓库权限

详细的权限配置请参考 [GITHUB_PERMISSIONS.md](./GITHUB_PERMISSIONS.md)

关键配置项：

1. **Actions 权限**：
   - 进入 Settings → Actions → General
   - Workflow permissions 选择 "Read and write permissions"

2. **GitHub Pages 配置**：
   - 进入 Settings → Pages
   - Source 选择 "GitHub Actions"

### 第五步：配置 Vite 基础路径

如果您的仓库名称不是 `emotion-museum`，请修改 `vite.config.js`：

```javascript
base: process.env.GITHUB_PAGES ? '/您的仓库名/' : '/',
```

## GitHub Pages 配置

### 配置方式

#### 方式一：使用 GitHub Actions（推荐）

我们已配置好自动部署工作流，无需额外配置。每次推送到 main 分支都会自动触发部署。

1. 确保 `.github/workflows/deploy.yml` 文件存在
2. 在仓库 Settings → Pages 中：
   - Source 选择 "GitHub Actions"

#### 方式二：使用手动部署脚本

```bash
npm run deploy:gh-pages
```

### 访问您的网站

部署成功后，您的网站将可以通过以下地址访问：

```
https://您的用户名.github.io/emotion-museum/
```

首次部署可能需要几分钟时间，请耐心等待。

## CI/CD 工作流说明

### 工作流文件

工作流定义在 `.github/workflows/deploy.yml`

### 触发条件

- 推送到 `main` 或 `master` 分支
- 向 `main` 或 `master` 分支发起 Pull Request

### 工作流步骤

1. **Checkout** - 检出代码
2. **Setup Node.js** - 设置 Node.js 20 环境
3. **Install dependencies** - 安装依赖（使用 npm ci）
4. **Build** - 构建项目
5. **Upload artifact** - 上传构建产物
6. **Deploy to GitHub Pages** - 部署到 Pages

### 查看工作流状态

1. 进入仓库首页
2. 点击 "Actions" 标签
3. 选择对应的工作流运行
4. 查看详细日志

## 部署脚本使用

我们提供了一个强大的部署脚本 `scripts/github-deploy.sh`，可以通过 npm 脚本调用：

### 可用命令

| 命令 | 说明 |
|-----|------|
| `npm run github:init` | 初始化 Git 仓库 |
| `npm run github:create -- 仓库名` | 创建 GitHub 仓库 |
| `npm run github:push -- 分支名` | 推送到 GitHub |
| `npm run deploy:gh-pages` | 部署到 GitHub Pages |
| `npm run github:full -- 仓库名` | 完整部署流程 |

### 直接使用脚本

```bash
# 查看帮助
bash scripts/github-deploy.sh help

# 初始化
bash scripts/github-deploy.sh init

# 创建仓库
bash scripts/github-deploy.sh create my-repo

# 推送
bash scripts/github-deploy.sh push main

# 部署 Pages
bash scripts/github-deploy.sh deploy

# 完整流程
bash scripts/github-deploy.sh full my-repo
```

## 自定义配置

### 修改仓库基础路径

编辑 `vite.config.js`：

```javascript
base: process.env.GITHUB_PAGES ? '/your-repo-name/' : '/',
```

### 修改工作流触发分支

编辑 `.github/workflows/deploy.yml`：

```yaml
on:
  push:
    branches:
      - main
      - develop  # 添加其他分支
```

### 添加构建环境变量

在仓库 Settings → Secrets and variables → Actions 中添加：

- **Variables** 用于非敏感配置
- **Secrets** 用于敏感信息（如 API 密钥）

在工作流中使用：

```yaml
- name: Build
  env:
    MY_VARIABLE: ${{ vars.MY_VARIABLE }}
    MY_SECRET: ${{ secrets.MY_SECRET }}
  run: npm run build
```

## 常见问题

### 1. 构建失败

**问题**：GitHub Actions 构建失败

**解决方案**：
- 检查 `package.json` 中的依赖是否正确
- 确保 `npm run build` 在本地可以正常运行
- 查看 Actions 日志获取详细错误信息

### 2. GitHub Pages 显示 404

**问题**：访问 Pages 地址显示 404

**解决方案**：
- 确认部署已完成（查看 Actions）
- 检查 `vite.config.js` 中的 `base` 路径是否正确
- 等待几分钟，GitHub Pages 有时需要时间更新

### 3. 资源加载失败

**问题**：页面加载但 CSS/JS 资源 404

**解决方案**：
- 确保 `base` 路径配置正确
- 检查 `index.html` 中的资源引用是否使用相对路径
- 重新构建并部署

### 4. 权限错误

**问题**：Actions 提示权限不足

**解决方案**：
- 检查仓库 Actions 权限是否设置为 "Read and write"
- 确认工作流文件中的 `permissions` 配置正确
- 参考 [GITHUB_PERMISSIONS.md](./GITHUB_PERMISSIONS.md)

### 5. 如何部署到自定义域名

**解决方案**：
1. 在仓库根目录创建 `CNAME` 文件，内容为您的域名
2. 在域名 DNS 提供商处添加 CNAME 记录指向 `您的用户名.github.io`
3. 在仓库 Settings → Pages 中配置自定义域名

## 下一步

- 查看 [GITHUB_PERMISSIONS.md](./GITHUB_PERMISSIONS.md) 了解权限配置
- 配置 Dependabot 自动更新依赖
- 设置分支保护规则
- 添加 Issue 和 Pull Request 模板

## 参考资源

- [GitHub Pages 官方文档](https://docs.github.com/cn/pages)
- [GitHub Actions 官方文档](https://docs.github.com/cn/actions)
- [Vite 部署指南](https://vitejs.dev/guide/static-deploy.html#github-pages)
- [Git 基础教程](https://git-scm.com/book/zh/v2)
