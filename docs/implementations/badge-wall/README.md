# 徽章墙实现说明

## 功能定位
- 目标路由：`/badge-wall`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P2

## 当前现状
- 当前无徽章展示页
- 总文档已定义展示、详情、进度、分享四类能力

## 关联现有文件
- `badge-store.ts`（拟新增）
- `src/components/ui/*`

## 拟新增文件
- `src/pages/BadgeWallPage.tsx`
- `src/components/badge/BadgeGrid.tsx`
- `src/components/badge/BadgeDetailDrawer.tsx`
- `src/components/badge/BadgeProgressCard.tsx`
- `src/components/badge/BadgeShareCard.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/badge-wall`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 复用 `BadgeRecord`，增加 `shareImageConfig`

## 交互流程
1. 进入徽章墙查看已解锁与未解锁徽章
2. 点击徽章查看详情和达成条件
3. 查看解锁进度并生成分享卡

## 边界与降级策略
- 所有成就、花园和展示数据默认由本地记录派生。
- 不依赖服务端账号，也不包含公开社区能力。

## 验收标准
- 能展示已解锁和未解锁徽章
- 详情包含条件和轨迹
- 分享卡可单独预览

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
