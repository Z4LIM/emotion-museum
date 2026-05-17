# 情绪花园实现说明

## 功能定位
- 目标路由：`/garden`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P3

## 当前现状
- 当前无花园可视化页面
- 可复用展品频率、标签、成长标记作为花园生成依据

## 关联现有文件
- `museum-store.ts`
- `types/index.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/GardenPage.tsx`
- `src/components/garden/EmotionGardenCanvas.tsx`
- `src/components/garden/PlantGrowthCard.tsx`
- `src/components/garden/GardenManager.tsx`
- `src/components/garden/GardenSnapshotCard.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/garden`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增 `gardenPlants`、`gardenThemes`
- 以记录频率、情绪标签、成长标记生成植物映射

## 交互流程
1. 读取用户历史记录
2. 生成花园植物和主题
3. 允许用户命名、隐藏、整理
4. 生成快照卡

## 边界与降级策略
- 所有成就、花园和展示数据默认由本地记录派生。
- 不依赖服务端账号，也不包含公开社区能力。

## 验收标准
- 花园变化与记录行为存在清晰映射
- 可管理花园元素
- 可生成快照

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
