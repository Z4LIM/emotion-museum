# 成长标记系统实现说明

## 功能定位
- 目标路由：`/growth`
- 当前状态：未实现
- 功能类型：新增页面与详情增强
- 推荐优先级：P1

## 当前现状
- `src/pages/MuseumDetailPage.tsx` 目前只有归档/道别状态按钮
- 总文档已定义成长标记、仪式、故事整理方向

## 关联现有文件
- `MuseumDetailPage.tsx`
- `museum-store.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/GrowthPage.tsx`
- `src/components/growth/GrowthMarkerEditor.tsx`
- `src/components/growth/GrowthTimeline.tsx`
- `src/components/growth/StoryComposer.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/growth`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 展品结构增加 `growthMarkers`
- 新增 `growthStoryDrafts` 派生草稿

## 交互流程
1. 从详情页或成长页进入成长标记系统
2. 给展品打标签并补充注释
3. 把反思记录聚合成成长时间线
4. 从多条记录生成成长故事草稿

## 边界与降级策略
- 保持纯静态网页前提，所有数据默认落本地。
- 优先用本地派生统计或模板化规则替代服务端能力。

## 验收标准
- 成长标记可回溯到具体展品
- 时间线可展示事件到转变
- 成长故事可二次编辑

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
