# 个人博物馆实现说明

## 功能定位
- 目标路由：`/museum`
- 当前状态：部分已实现，待增强
- 功能类型：现有页面增强
- 推荐优先级：P1

## 当前现状
- `src/pages/MuseumPage.tsx` 已有展品列表与情绪筛选
- `src/stores/museum-store.ts` 已有展品载入、筛选与查询
- `src/lib/storage/exhibits.ts` 已有本地展品持久化

## 关联现有文件
- `MuseumPage.tsx`
- `museum-store.ts`
- `exhibits.ts`

## 拟新增文件
- `src/components/museum/ExhibitWaterfall.tsx`
- `src/components/museum/EmotionThermometer.tsx`
- `src/components/museum/TodayGallery.tsx`
- `src/components/museum/ReflectionSummaryCard.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/museum`。
- 若属于现有页面增强，则优先在原路由下补强；若属于新增页面，则需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 增加按日期聚合结果
- 派生 `dailyExhibitCount`、`dailyEmotionScore`、`dailyReflectionCount`

## 交互流程
1. 进入 `/museum` 并加载本地展品
2. 按日期聚合并渲染瀑布流
3. 计算近期情绪波动生成温度计
4. 从当天数据抽取当日画廊
5. 展示反思摘要入口

## 边界与降级策略
- 所有数据默认落本地，不依赖服务端账号、审核、实时同步。
- 若功能需要智能感，优先采用本地规则、模板拼接或派生统计。
- 移动端保留完整主流程，但可降低装饰复杂度。

## 验收标准
- 同一天展品形成明显视觉聚合
- 同时看到记录、波动、反思三个层次
- 无数据时有清晰引导状态

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
