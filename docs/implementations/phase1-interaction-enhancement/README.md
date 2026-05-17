# Phase 1 交互增强 - 整体设计文档

> 日期：2026-05-16
> 状态：设计完成，待实施
> 版本：v1.0

## 一、设计目标

将情绪博物馆从"工具"转变为"陪伴者"。当前版本的核心闭环（输入 → 结果 → 收藏）功能完整，但互动深度不足。Phase 1 聚焦于让每一步都更有温度和反馈。

## 二、功能总览

| # | 功能 | 目标位置 | 优先级 | 文档 |
|---|------|---------|--------|------|
| 1 | 实时输入反馈气泡 | 首页输入区 | P0 | [emotion-bubble/README.md](./emotion-bubble/README.md) |
| 2 | AI 多模式回应切换 | 结果页回应卡片 | P0 | [ai-response-modes/README.md](./ai-response-modes/README.md) |
| 3 | 无声陪伴模式 | 首页 + 结果页 | P0 | [silent-companion/README.md](./silent-companion/README.md) |
| 4 | 同频样本互动增强 | 结果页同频区域 | P1 | [frequency-interaction/README.md](./frequency-interaction/README.md) |
| 5 | 进度反馈与里程碑 | 首页 + 结果页 | P1 | [progress-milestones/README.md](./progress-milestones/README.md) |
| 6 | 输入过程 AI 陪伴 | 首页输入区 | P1 | [ai-companion-hints/README.md](./ai-companion-hints/README.md) |

## 三、整体数据模型变更

### 3.1 新增类型定义（`src/types/index.ts`）

```typescript
// AI 回应模式（功能 2 + 3）
export type AiResponseMode = 'empathy' | 'action' | 'perspective' | 'silent';

// 共鸣记录（功能 4）
export interface ResonanceRecord {
  sampleId: string;
  liked: boolean;
  likedAt?: string;
  favorited: boolean;
  favoritedAt?: string;
}

// 收藏的温暖（功能 4）
export interface SavedWarmth {
  id: string;
  sampleId: string;
  content: string;
  emotionTag: string;
  likedCount: number;
  favoritedAt: string;
}

// 进度与里程碑（功能 5）
export interface MilestoneRecord {
  id: string;
  name: string;
  emoji: string;
  unlockedAt: string;
}
```

### 3.2 新增 Store

| Store | 职责 | 持久化 |
|-------|------|--------|
| `resonance-store.ts` | 共鸣记录、收藏夹 | 是（`emotion-museum-resonance`） |
| `progress-store.ts` | 累计记录、连续天数、里程碑 | 是（`emotion-museum-progress`） |

### 3.3 现有 Store 扩展

| Store | 新增字段 |
|-------|---------|
| `emotion-store.ts` | `responseMode: AiResponseMode`, `setResponseMode()` |

## 四、新增组件清单

| 组件 | 路径 | 归属功能 | 类型 |
|------|------|---------|------|
| `EmotionBubble` | `src/components/emotion/EmotionBubble.tsx` | 1 | 交互组件 |
| `useEmotionBubble` | `src/components/emotion/useEmotionBubble.ts` | 1 | Hook |
| `ResponseModeSwitcher` | `src/components/result/ResponseModeSwitcher.tsx` | 2 | 交互组件 |
| `SilentCompanionPanel` | `src/components/result/SilentCompanionPanel.tsx` | 3 | 展示组件 |
| `SilentModeToggle` | `src/components/emotion/SilentModeToggle.tsx` | 3 | 交互组件 |
| `FrequencySampleCardInteractive` | `src/components/frequency/FrequencySampleCardInteractive.tsx` | 4 | 交互组件 |
| `WarmthCollectionDrawer` | `src/components/result/WarmthCollectionDrawer.tsx` | 4 | 展示组件 |
| `ProgressStatusBar` | `src/components/progress/ProgressStatusBar.tsx` | 5 | 展示组件 |
| `MilestoneDialog` | `src/components/progress/MilestoneDialog.tsx` | 5 | 弹窗组件 |
| `AICompanionHint` | `src/components/emotion/AICompanionHint.tsx` | 6 | 展示组件 |

## 五、新增业务逻辑

| 模块 | 路径 | 职责 |
|------|------|------|
| `buildMultiModeResponse` | `src/lib/rules/buildMultiModeResponse.ts` | 多模式回应生成 |
| `companionHints` | `src/lib/rules/companionHints.ts` | AI 陪伴提示文案 |
| `milestones` | `src/lib/rules/milestones.ts` | 里程碑判断逻辑 |
| `resonance storage` | `src/lib/storage/resonance.ts` | 共鸣数据持久化 |
| `progress storage` | `src/lib/storage/progress.ts` | 进度数据持久化 |

## 六、修改文件清单

| 文件 | 修改内容 |
|------|---------|
| `src/types/index.ts` | 新增 AiResponseMode、ResonanceRecord 等类型 |
| `src/stores/emotion-store.ts` | 新增 responseMode 状态 |
| `src/stores/index.ts` | 导出新 store |
| `src/pages/HomePage.tsx` | 集成气泡、陪伴提示、进度条、无声模式切换 |
| `src/pages/ResultPage.tsx` | 集成模式切换器、无声面板、里程碑弹窗 |
| `src/components/emotion/index.ts` | 导出新组件 |
| `src/components/result/index.ts` | 导出新组件 |
| `src/components/frequency/index.ts` | 导出互动版卡片 |

## 七、功能间依赖关系

```
功能 1（反馈气泡）  ──────────────────────────  无依赖
功能 2（多模式回应） ─── 依赖 ──→  emotion-store 扩展
功能 3（无声陪伴）   ─── 依赖 ──→  功能 2（AiResponseMode 类型）
功能 4（同频互动）   ──────────────────────────  无依赖
功能 5（进度里程碑） ──────────────────────────  无依赖
功能 6（AI 陪伴提示） ──────────────────────────  无依赖
```

**可并行开发的功能：** 1、4、5、6
**需要先完成功能 2 的：** 3

## 八、交互时序图

### 8.1 完整用户流程

```
用户打开首页
    │
    ├── 显示进度条（功能 5）
    │
    ├── 用户开始输入
    │   ├── 气泡进入"倾听"状态（功能 1）
    │   └── 输入超过 10 字 → 气泡进入"感受"状态（功能 1）
    │
    ├── 用户选择情绪标签
    │   ├── 气泡进入"共情"状态（功能 1）
    │   └── 输入区下方显示陪伴提示（功能 6，6 秒后消失）
    │
    ├── 用户开启无声陪伴模式（功能 3）
    │
    ├── 用户点击提交
    │   ├── 记录提交进度（功能 5）
    │   └── 检查是否解锁里程碑（功能 5）
    │
    ├── 结果页展示
    │   ├── 如果是无声模式 → 显示无声陪伴面板（功能 3）
    │   ├── 否则 → 显示多模式回应卡片（功能 2）
    │   ├── 如果有新里程碑 → 弹出庆祝弹窗（功能 5）
    │   ├── 同频样本支持点赞和收藏（功能 4）
    │   └── 底部显示收藏入口（功能 4）
    │
    └── 用户返回首页
        └── 进度条更新（功能 5）
```

## 九、性能考量

| 关注点 | 策略 |
|--------|------|
| 气泡动画性能 | 使用 CSS `transform` 和 `opacity`，避免 layout thrash |
| 小信号定时器 | 使用单个 interval + 队列管理，不创建过多定时器 |
| localStorage 写入 | 仅在数据变更时写入，不每次渲染都写 |
| 里程碑检查 | 仅在提交时检查一次，不在渲染时重复计算 |
| 粒子动画 | 限制同时存在的粒子数（≤ 20） |

## 十、可访问性

| 场景 | 要求 |
|------|------|
| 气泡动画 | `prefers-reduced-motion` 时降低频率 |
| 模式切换 | 键盘 Tab 导航 + Enter 激活 |
| 里程碑弹窗 | ESC 关闭，聚焦管理 |
| 颜色对比度 | 所有文字满足 WCAG AA 标准 |

## 十一、验收标准（整体）

1. 所有 6 个功能正常工作，无运行时错误
2. 状态正确持久化，刷新页面后恢复
3. 动画流畅，无明显卡顿
4. 移动端适配良好
5. 不影响现有功能
6. TypeScript 类型检查通过
7. 代码符合项目现有风格
