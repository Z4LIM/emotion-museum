# GitHub 仓库权限配置指南

本指南将帮助您正确配置 GitHub 仓库的权限设置，确保 CI/CD 工作流和 GitHub Pages 能够正常运行。

## 1. 仓库基础权限设置

### 1.1 仓库可见性

根据您的需求选择仓库可见性：

- **公开 (Public)**: 任何人都可以查看和克隆仓库，适合开源项目
- **私有 (Private)**: 只有您和您邀请的协作者可以访问

设置位置：
- 仓库首页 → Settings → General → Danger Zone → Change repository visibility

### 1.2 分支保护规则

建议为主要分支设置保护规则：

1. 进入仓库设置
2. 选择 "Branches" → "Branch protection rules"
3. 点击 "Add rule"
4. 配置以下设置：

```
Branch name pattern: main
Require a pull request before merging: ✓
Require approvals: 可选（建议 1 人）
Require status checks to pass before merging: ✓
Require branches to be up to date before merging: ✓
Include administrators: 可选
```

## 2. GitHub Actions 权限配置

### 2.1 工作流权限

确保工作流具有正确的权限：

1. 仓库设置 → Actions → General
2. 在 "Workflow permissions" 部分选择：
   - **Read and write permissions**
   - 勾选 "Allow GitHub Actions to create and approve pull requests"

### 2.2 仓库 Secrets 管理

如需在工作流中使用敏感信息：

1. 仓库设置 → Secrets and variables → Actions
2. 点击 "New repository secret"
3. 添加以下 Secrets（如需要）：

| Secret 名称 | 描述 |
|------------|------|
| `PRIVATE_KEY` | 部署合约的私钥（如有需要） |
| `POLYGONSCAN_API_KEY` | Polygonscan API 密钥 |
| `PINATA_API_KEY` | Pinata IPFS API 密钥 |
| `PINATA_SECRET_API_KEY` | Pinata IPFS 密钥 |

## 3. GitHub Pages 权限配置

### 3.1 Pages 部署源设置

1. 仓库设置 → Pages
2. 在 "Build and deployment" 部分：
   - Source: 选择 "Deploy from a branch" 或 "GitHub Actions"
   - 如果使用分支：
     - Branch: `gh-pages` 或 `main`
     - Folder: `/ (root)` 或 `/docs`

### 3.2 Pages 访问权限

1. 在 Pages 设置页面的 "Pages visibility" 部分
2. 选择访问权限：
   - **Public**: 任何人都可以访问
   - **Private**: 只有仓库协作者可以访问（仅适用于私有仓库）

## 4. 协作者权限管理

### 4.1 添加协作者

1. 仓库设置 → Collaborators and teams
2. 点击 "Add people"
3. 输入 GitHub 用户名或邮箱
4. 选择角色权限：

| 角色 | 权限 |
|-----|------|
| Read | 只能读取和克隆 |
| Triage | 可管理 issues 和 PR |
| Write | 可推送代码和管理 PR |
| Maintain | 可管理仓库设置（除敏感操作） |
| Admin | 完全权限 |

### 4.2 团队管理

如果使用 GitHub Teams：

1. 点击 "Add teams"
2. 选择团队并设置权限级别

## 5. 部署密钥和访问令牌

### 5.1 部署密钥（Deploy Keys）

如需服务器访问仓库：

1. 仓库设置 → Deploy keys
2. 点击 "Add deploy key"
3. 填写标题和公钥
4. 勾选 "Allow write access" 如需要写权限

### 5.2 个人访问令牌（PAT）

创建具有特定权限的访问令牌：

1. GitHub 用户设置 → Developer settings → Personal access tokens → Tokens (classic)
2. 点击 "Generate new token (classic)"
3. 选择所需的 scopes：
   - `repo`: 完全控制仓库
   - `repo_deployment`: 访问部署状态
   - `public_repo`: 仅访问公开仓库
   - `workflow`: 更新 GitHub Actions 工作流

## 6. 安全最佳实践

### 6.1 Secrets 安全

- 永远不要将敏感信息提交到代码仓库
- 使用 GitHub Secrets 管理所有机密
- 定期轮换 Secrets
- 最小权限原则：只授予必要的访问权限

### 6.2 依赖项安全

- 启用 Dependabot：仓库设置 → Code security and analysis
- 启用 "Dependabot alerts"
- 启用 "Dependabot security updates"
- 定期审查并更新依赖项

### 6.3 代码审查

- 要求所有代码更改通过 Pull Request
- 至少需要一人批准
- 启用状态检查，确保 CI 通过才能合并
- 使用 CODEOWNERS 文件自动分配审查者

## 7. 故障排除

### 7.1 Actions 权限错误

如果遇到权限错误：

```
Error: Permission denied to ...
```

解决方案：
1. 检查工作流文件中的 `permissions` 配置
2. 确认仓库的 Actions 权限设置正确
3. 验证 Secrets 是否正确配置

### 7.2 Pages 部署失败

如果 Pages 部署失败：

1. 检查 Pages 源分支是否存在
2. 确认 `gh-pages` 分支有内容
3. 检查 Actions 工作流日志获取详细错误
4. 验证仓库具有 Pages 访问权限

## 8. 权限配置检查清单

- [ ] 仓库可见性设置正确
- [ ] 分支保护规则已配置
- [ ] GitHub Actions 权限设置为读写
- [ ] 必要的 Secrets 已添加
- [ ] GitHub Pages 源已配置
- [ ] 协作者权限已正确分配
- [ ] Dependabot 已启用
- [ ] 代码审查策略已设置

## 相关资源

- [GitHub 官方文档 - 仓库权限](https://docs.github.com/cn/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/managing-teams-and-people-with-access-to-your-repository)
- [GitHub Actions 权限](https://docs.github.com/cn/actions/security-guides/automatic-token-authentication)
- [GitHub Pages 配置](https://docs.github.com/cn/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
