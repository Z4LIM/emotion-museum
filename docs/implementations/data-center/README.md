# 数据管理中心实现说明

## 功能定位
- 目标路由：`/data-center`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P0

## 当前现状
- `src/stores/museum-store.ts` 仅支持单展品状态修改
- `src/lib/storage/exhibits.ts` 尚无归档记录、告别记录、试运营记录三类独立视图

## 关联现有文件
- `museum-store.ts`
- `exhibits.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/DataCenterPage.tsx`
- `src/components/data-center/ArchiveList.tsx`
- `src/components/data-center/FarewellList.tsx`
- `src/components/data-center/TrialRecordList.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/data-center`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增 `archiveRecords`、`farewellRecords`、`trialOperationLogs` 本地结构
- 增加批量删除、恢复、导出所需派生方法

## 交互流程
1. 进入数据中心查看总览统计
2. 切换归档/告别/试运营标签
3. 执行筛选、检索与恢复
4. 按需导出或批量清理

## 边界与降级策略
- 保持纯静态网页前提，所有数据默认落本地。
- 优先用本地派生统计或模板化规则替代服务端能力。

## 验收标准
- 可统一查看三类记录
- 支持恢复与删除
- 支持本地导出 JSON/CSV

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
