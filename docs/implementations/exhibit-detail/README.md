# 展品详情页实现说明

## 功能定位
- 目标路由：`/museum/:id`
- 当前状态：部分已实现，待增强
- 功能类型：现有页面增强
- 推荐优先级：P0

## 当前现状
- `src/pages/MuseumDetailPage.tsx` 已有展品详情、AI 回应与状态管理
- `src/components/result/EmotionResponseCard.tsx` 已有 AI 回应展示卡
- `src/lib/storage/exhibits.ts` 当前只支持保存、删除与状态更新

## 关联现有文件
- `MuseumDetailPage.tsx`
- `EmotionResponseCard.tsx`
- `exhibits.ts`

## 拟新增文件
- `src/components/museum/ReflectionEditor.tsx`
- `src/components/museum/ReflectionTimeline.tsx`
- `src/components/museum/FarewellRitualDialog.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/museum/:id`。
- 若属于现有页面增强，则优先在原路由下补强；若属于新增页面，则需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 展品数据扩展 `reflections`、`archivedAt`、`farewelledAt`
- 本地存储补充反思追加与仪式记录

## 交互流程
1. 展示原始内容、AI 回应与展品元信息
2. 用户新增一条反思记录
3. 反思记录按时间轴展示
4. 用户执行归档、恢复或道别
5. 道别后详情页进入只读展示态

## 边界与降级策略
- 所有数据默认落本地，不依赖服务端账号、审核、实时同步。
- 若功能需要智能感，优先采用本地规则、模板拼接或派生统计。
- 移动端保留完整主流程，但可降低装饰复杂度。

## 验收标准
- 一个展品可保存多条反思
- 归档与道别状态有清晰差异
- 道别动作有明确仪式化确认

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
