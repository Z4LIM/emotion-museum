# 情绪博物馆前端应用

这是情绪博物馆项目的前端应用，使用 React + TypeScript + Vite 构建。

## 功能特性

- 情绪输入和分析
- 情绪可视化展示
- 情绪徽章系统
- 响应式设计
- 与后端 API 集成

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

前端服务将运行在 http://localhost:3001

### 3. 构建生产版本

```bash
npm run build
```

## 项目结构

```
├── src/
│   ├── components/      # 组件
│   ├── pages/           # 页面
│   ├── services/        # API 服务
│   ├── types/           # TypeScript 类型定义
│   ├── utils/           # 工具函数
│   ├── App.tsx          # 主应用组件
│   └── main.tsx         # 应用入口
├── public/              # 静态资源
├── index.html           # HTML 模板
├── tsconfig.json        # TypeScript 配置
├── vite.config.ts       # Vite 配置
└── package.json         # 项目配置和依赖
```

## 开发指南

### 代码规范

- 使用 TypeScript
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 组件和函数使用有意义的命名
- 添加必要的注释

### 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

Type 类型：
- `feat`: 新功能
- `fix`: 修复 Bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具相关

## 贡献

请参考项目根目录的 [CONTRIBUTING.md](../CONTRIBUTING.md) 文件。

## 许可证

本项目使用 MIT 许可证 - 详见 [LICENSE](../LICENSE) 文件。

