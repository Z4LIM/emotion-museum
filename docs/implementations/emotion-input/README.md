# 情绪输入页实现说明

## 功能定位
- 目标路由：`/`
- 当前状态：部分已实现，待增强
- 功能类型：现有页面增强
- 推荐优先级：P0

## 当前现状
- `src/pages/HomePage.tsx` 已有输入首页结构
- `src/components/emotion/EmotionInputBox.tsx` 已有文字输入框
- `src/components/emotion/EmotionTagSelector.tsx` 已有标签选择
- `src/components/emotion/VoiceRecordButton.tsx` 已有录音按钮组件
- `src/components/emotion/useVoiceRecorder.ts` 已有语音识别 Hook
- `src/stores/emotion-store.ts` 已有草稿与录音状态

## 关联现有文件
- `HomePage.tsx`
- `EmotionInputBox.tsx`
- `VoiceRecordButton.tsx`
- `emotion-store.ts`

## 拟新增文件
- `src/components/emotion/VoiceInputPanel.tsx`
- `src/components/emotion/RewritePreviewCard.tsx`
- `src/components/emotion/TrialModeBanner.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/`。
- 若属于现有页面增强，则优先在原路由下补强；若属于新增页面，则需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- `emotion-store` 增加 `inputMode`、`rewritePreview`、`isPreviewGenerating`、`trialModeNoticeSeen`
- 保存时保留 `originalContent` 与 `rewrittenPreview`

## 交互流程
1. 用户输入文字或启动语音识别
2. 语音结果回填输入区
3. 用户选择标签或走自动识别
4. 点击重构预览查看柔化稿
5. 确认后生成结果并进入 `/result`

## 边界与降级策略
- 所有数据默认落本地，不依赖服务端账号、审核、实时同步。
- 若功能需要智能感，优先采用本地规则、模板拼接或派生统计。
- 移动端保留完整主流程，但可降低装饰复杂度。

## 验收标准
- 支持文字、语音、混合输入
- 预览稿与原文可切换对比
- 试运营提示可关闭且本地记忆

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
