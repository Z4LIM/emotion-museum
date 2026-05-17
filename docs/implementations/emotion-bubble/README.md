# Phase 1 交互增强 - 实时输入反馈气泡

## 功能定位
- 目标组件：`EmotionInputBox` 右侧/上方
- 功能类型：新增交互组件
- 推荐优先级：P0

## 功能描述
用户输入情绪内容时，在输入框旁边显示动态"感受气泡"，让 AI 的"倾听感"可视化。气泡根据输入状态自动切换文案和表情，营造被关注和陪伴的体验。

## 交互状态机

| 状态 | 触发条件 | 气泡文案 | 表情 | 动画 |
|------|---------|---------|------|------|
| 空闲 | 输入框为空且 2 秒未输入 | "准备好后，随时可以开始" | 🫂 | 轻微呼吸 |
| 倾听 | 用户正在输入中 | "我在听..." | 👂 | 柔和脉冲 |
| 感受 | 输入超过 10 字，或选中情绪标签 | "我感受到了..." | 💭 | 光晕扩散 |
| 思考 | 输入停止 1.5 秒后（字数 > 15） | "让我想想怎么回应你..." | ✨ | 闪烁思考 |
| 共情 | 选中特定情绪标签 | 根据标签显示不同共情语 | 对应表情 | 淡入 |

## 情绪标签共情文案

| 标签 | 共情文案 | 表情 |
|------|---------|------|
| overthinking（犹豫内耗） | "反复思考的人，往往最认真" | 🤔 |
| anxiety（内心焦虑） | "不安的时候，我在这里陪你" | 🫶 |
| read-guess（已读乱猜） | "等待的心情，我懂" | 💌 |
| fake-calm（故作平静） | "不必总是那么坚强" | 🌿 |
| midnight-emo（深夜emo） | "深夜的情绪总是特别真实" | 🌙 |

## 技术实现

### 新增文件
- `src/components/emotion/EmotionBubble.tsx` - 气泡组件
- `src/components/emotion/useEmotionBubble.ts` - 气泡状态 Hook

### 修改文件
- `src/pages/HomePage.tsx` - 集成气泡到输入区
- `src/components/emotion/index.ts` - 导出新增组件

### 状态逻辑（useEmotionBubble Hook）

```typescript
interface EmotionBubbleState {
  visible: boolean;        // 是否显示
  phase: 'idle' | 'listening' | 'feeling' | 'thinking' | 'empathizing';
  text: string;            // 显示文案
  emoji: string;           // 表情符号
}
```

**核心逻辑：**
1. 监听 `draft` 长度变化，判断输入状态
2. 使用 `useDebounce`（1.5 秒）检测输入停顿
3. 监听 `selectedTag` 变化触发共情状态
4. 空闲超过 3 秒隐藏气泡（可选，保持简洁）

### 气泡组件设计

```
┌─────────────────────────┐
│  👂  我在听...          │  ← 毛玻璃背景
│                         │     圆角 20px
│  [柔和脉冲光晕效果]      │     浮动在输入框右上方
└─────────────────────────┘
```

**CSS 样式要点：**
- 毛玻璃效果：`backdrop-blur-md bg-white/60`
- 圆角：`rounded-2xl`
- 位置：绝对定位于输入容器右上角
- 动画：Framer Motion 的 `animate` 属性控制脉冲/呼吸/闪烁

### 动画细节

**倾听状态（脉冲）：**
```typescript
animate={{ scale: [1, 1.04, 1], opacity: [0.85, 1, 0.85] }}
transition={{ duration: 2.5, repeat: Infinity }}
```

**感受状态（光晕）：**
```typescript
animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
transition={{ duration: 3, repeat: Infinity }}
```

**思考状态（闪烁）：**
```typescript
animate={{ opacity: [0.6, 1, 0.6] }}
transition={{ duration: 1.5, repeat: Infinity }}
```

## 集成方式

在 `HomePage.tsx` 中，将气泡放在输入框容器内：

```tsx
<div className="relative">
  <EmotionInputBox ... />
  <EmotionBubble
    draft={draft}
    selectedTag={selectedTag}
  />
</div>
```

## 边界处理
- 录音状态下不显示文字输入气泡（已有录音状态指示器）
- 预览稿已采用时不显示（inputMode === 'preview'）
- `prefers-reduced-motion` 时降低动画频率
- 气泡文案不遮挡输入内容

## 验收标准
- 输入时气泡正确切换"倾听"状态
- 停顿后气泡切换"思考"状态
- 选中情绪标签后显示对应共情文案
- 动画流畅不卡顿
- 移动端适配良好，不超出视口
