# 情绪盲盒实现说明

## 功能定位
- 目标路由：`/blindbox`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P2

## 当前现状
- 当前无随机回看或手写感想页面
- `src/lib/storage/exhibits.ts` 可作为历史展品数据来源

## 关联现有文件
- `exhibits.ts`
- `museum-store.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/BlindboxPage.tsx`
- `src/components/blindbox/DailyBlindboxCard.tsx`
- `src/components/blindbox/HandwrittenNoteCanvas.tsx`
- `src/components/blindbox/SoftenedReplyPreview.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/blindbox`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增 `dailyBlindboxAssignments` 与 `blindboxNotes`
- 为展品挂接“今日回看记录”

## 交互流程
1. 每天随机抽取一条自己的历史展品
2. 展示盲盒卡片与原始记录
3. 用户写下手写感想
4. 本地规则生成柔化预览并保存为反思

## 边界与降级策略
- 保持纯静态网页前提，所有数据默认落本地。
- 优先用本地派生统计或模板化规则替代服务端能力。

## 验收标准
- 每天可回看一条自己的历史展品
- 可保存手写感想
- 柔化预览可见

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
