# 时光信笺实现说明

## 功能定位
- 目标路由：`/letters`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P3

## 当前现状
- 当前无写信、延迟开启、回信功能
- 可复用本地存储与展品时间线能力

## 关联现有文件
- `museum-store.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/LettersPage.tsx`
- `src/components/letters/FutureLetterEditor.tsx`
- `src/components/letters/SeedTimeline.tsx`
- `src/components/letters/ReplyLetterCard.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/letters`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增 `futureLetters`、`emotionSeeds`
- 支持开启时间、回信时间、状态字段

## 交互流程
1. 写信并设置开启时间
2. 信件作为情绪种子进入时间线
3. 到期后在页面中高亮提醒
4. 用户阅读旧信并写回信

## 边界与降级策略
- 信件默认私密，仅保存在本地。
- 到期提醒优先用站内高亮与页面提示，不依赖消息系统。

## 验收标准
- 支持写信、延迟开启、回信闭环
- 默认私密
- 到期提醒清晰

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
