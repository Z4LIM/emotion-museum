# 个人设置实现说明

## 功能定位
- 目标路由：`/settings`
- 当前状态：未实现
- 功能类型：新增页面
- 推荐优先级：P1

## 当前现状
- `src/pages/AboutPage.tsx` 可复用理念说明内容
- 暂无统一设置页与本地数据管理入口

## 关联现有文件
- `AboutPage.tsx`
- `ui-store.ts`
- `src/components/ui/*`

## 拟新增文件
- `src/pages/SettingsPage.tsx`
- `src/components/settings/PrivacySettingsPanel.tsx`
- `src/components/settings/StorageManager.tsx`
- `src/components/settings/CrisisInterventionSettings.tsx`
- `src/components/settings/HelpCenterPanel.tsx`

## 页面与路由规划
- 当前路由基线来自 `src/App.tsx`。
- 本功能目标路由为 `/settings`。
- 需要在 `src/App.tsx` 与 `src/pages/index.ts` 中补充路由出口。

## 组件拆分建议
- 页面容器负责整体布局、状态汇总与路由入口。
- 展示组件负责卡片、图表、时间线、说明区等静态展示。
- 交互组件负责表单、筛选、弹窗、抽屉、操作按钮等行为区。

## 数据结构与状态建议
- 新增 `userSettings` 与 `crisisPreferences` 本地存储
- 增加本地存储大小估算与清理策略

## 交互流程
1. 进入设置页查看隐私和帮助信息
2. 调整危机提示与试运营提示开关
3. 查看本地存储占用并执行清理
4. 进入帮助中心查看产品理念

## 边界与降级策略
- 所有设置和引导状态都默认落本地，不依赖账号体系。
- 新增页面需要在 `src/App.tsx` 与 `src/pages/index.ts` 中预留路由出口。

## 验收标准
- 能查看并调整本地设置
- 能查看数据占用并清理
- 帮助中心内容完整可读

## 推荐实现顺序
- 第一步：补页面容器、路由入口和空状态。
- 第二步：补核心展示组件与本地状态结构。
- 第三步：补主交互区和反馈提示。
- 第四步：补视觉细节、降级策略和边缘状态。
