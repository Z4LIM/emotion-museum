# 首次使用引导实现说明

## 功能定位
- 目标路由：`/onboarding`
- 当前状态：未实现
- 功能类型：新增页面与路由守卫
- 推荐优先级：P1

## 当前现状
- `src/App.tsx` 当前只有首页、结果页、博物馆、详情页、关于页路由
- 暂无首次访问状态记录

## 关联现有文件
- `App.tsx`
- `pages/index.ts`
- `AboutPage.tsx`

## 拟新增文件
- `src/pages/OnboardingPage.tsx`
- `src/components/onboarding/IntroSlides.tsx`
- `src/components/onboarding/ModeSelector.tsx`
- `src/components/onboarding/TrialModeIntro.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/onboarding`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增 `hasCompletedOnboarding` 与 `selectedMode` 本地状态
- 在应用启动时判断是否需要跳转 onboarding

## 交互流程
1. 首次访问进入引导页
2. 阅读产品理念
3. 选择模式
4. 确认试运营说明后进入首页
5. 后续通过设置页可再次修改

## 边界与降级策略
- 所有设置和引导状态都默认落本地，不依赖账号体系。
- 新增页面需要在 `src/App.tsx` 与 `src/pages/index.ts` 中预留路由出口。

## 验收标准
- 首次访问会被正确引导
- 可跳过但不影响后续使用
- 已完成用户不会被重复打断

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
