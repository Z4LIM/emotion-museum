# 情绪天气报告实现说明

## 功能定位
- 目标路由：`/weather-report`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P1

## 当前现状
- 当前仅有展品列表，暂无趋势分析页
- `src/types/index.ts` 已定义情绪标签与展品基础字段

## 关联现有文件
- `museum-store.ts`
- `types/index.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/WeatherReportPage.tsx`
- `src/components/weather/EmotionWaveChart.tsx`
- `src/components/weather/CycleAnalysisCard.tsx`
- `src/components/weather/ExportPanel.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/weather-report`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增日/周/月聚合派生统计
- 生成 `dailyEmotionSeries`、`tagFrequencySummary`、`streakSummary`

## 交互流程
1. 读取全部展品
2. 按时间生成波形趋势
3. 生成周期分析与连续记录统计
4. 导出本地 JSON/CSV 报告

## 边界与降级策略
- 所有设置和引导状态都默认落本地，不依赖账号体系。
- 新增页面需要在 `src/App.tsx` 与 `src/pages/index.ts` 中预留路由出口。

## 验收标准
- 可看到情绪波动趋势
- 可看到高频情绪与连续记录天数
- 可导出本地数据

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
