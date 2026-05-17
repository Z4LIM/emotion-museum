# Phase 1 交互增强 - AI 多模式回应系统

## 功能定位
- 目标页面：`ResultPage.tsx` 的结果展示区
- 功能类型：现有功能增强（AI 回应卡片）
- 推荐优先级：P0

## 功能描述
结果页的 AI 回应不再只有一种固定模板，而是提供三种回应模式，用户可随时切换。回应内容根据模式动态生成，提供不同的情感支持角度。

## 三种回应模式

| 模式 | 图标 | 名称 | 特点 | 适用场景 |
|------|------|------|------|---------|
| empathy | 🫂 | 共情倾听 | 深度共情，不急于给建议 | 用户需要倾诉和安慰时 |
| action | 💡 | 微小行动 | 提供具体、可操作的小建议 | 用户需要方向时 |
| perspective | ✨ | 视角转换 | 帮助从不同角度看问题 | 用户陷入思维困境时 |

## 回应内容设计

### 模式：共情倾听（empathy）

基于情绪标签的共情模板，示例：

```
overthinking:
- "反复思考真的很消耗精力。你能察觉到自己在内耗，这本身就是一种觉察力。"
- "脑子停下来的时候，往往是因为有些东西还没被安放。没关系，我在这里陪你。"

anxiety:
- "那种不安感一定很难受。你不需要立刻解决它，先承认它的存在就好。"
- "焦虑的时候，身体和心都在拉警报。你已经很棒了，还在努力面对。"

read-guess:
- "等待回复的过程真的很煎熬。你的感受是真实的，不需要否定它。"
- "忍不住去想对方的想法，这是人之常情。但此刻更重要的是照顾自己。"

fake-calm:
- "能撑到现在已经很了不起了。不必总是那么坚强，允许自己疲惫。"
- "表面平静的人，往往内心承担了更多。你值得被温柔对待。"

midnight-emo:
- "深夜的情绪总是格外敏锐。这不是脆弱，是你在和自己真实地对话。"
- "夜晚的情绪需要被看见。明天醒来时，它可能会轻一些。"
```

### 模式：微小行动（action）

具体、可操作的小建议，示例：

```
overthinking:
- "或许可以试试把担心的事情写下来？有时候看见它们，就没有那么可怕了。"
- "给自己设个'思考时间'：每天 15 分钟专门想这件事，其他时间先放一放。"

anxiety:
- "试试做三次深呼吸：吸气 4 秒，停顿 4 秒，呼气 6 秒。不用解决问题，只是让身体平静。"
- "去喝一杯温水，或者洗个热水澡。让身体先放松下来。"

read-guess:
- "去做一件需要专注的事情吧：看一集剧、玩一局游戏、运动 10 分钟。转移注意力不是逃避。"
- "把想说的话写下来但不发送。给自己一个表达出口。"

fake-calm:
- "找一个安全的地方卸下伪装：给信任的朋友发条消息，或者写下来。"
- "今天允许自己不做任何'应该'做的事，只做'想'做的事。"

midnight-emo:
- "如果睡不着，别强迫自己。起来喝杯热饮，听点轻音乐，或者看几页书。"
- "把此刻的感受写下来。明天的你回头看，会感谢今晚的自己。"
```

### 模式：视角转换（perspective）

帮助换角度看问题，示例：

```
overthinking:
- "如果是你最好的朋友遇到这件事，你会对他说什么？有时候我们对自己比对待别人苛刻得多。"
- "你最担心的那个结果，发生的概率有多大？如果真的发生了，你真的应付不了吗？"

anxiety:
- "焦虑往往来自'如果……怎么办'。但你有没有想过：如果一切顺利呢？"
- "五年后回头看今天，你觉得这件事还会那么重要吗？"

read-guess:
- "你收到的沉默，可能和你想的完全无关。对方可能在忙、在整理思绪，甚至手机没电了。"
- "一段关系不需要靠即时回复来证明价值。真正重要的关系经得起等待。"

fake-calm:
- "如果你身边的人也在强撑，你会对他说什么？为什么不对自己说同样的话？"
- "'看起来没事'是一种能力，但也别忘了你有权'有事'。"

midnight-emo:
- "深夜的你和白天的你都是真实的自己。不必否定任何一方。"
- "情绪像潮汐，有涨有落。现在的低谷不代表永远。"
```

## 技术实现

### 新增文件
- `src/lib/rules/buildMultiModeResponse.ts` - 多模式回应生成逻辑
- `src/components/result/ResponseModeSwitcher.tsx` - 模式切换器组件

### 修改文件
- `src/types/index.ts` - 新增 `AiResponseMode` 类型
- `src/stores/emotion-store.ts` - 新增 `responseMode` 状态
- `src/components/result/EmotionResponseCard.tsx` - 集成模式切换器
- `src/pages/ResultPage.tsx` - 传递模式到回应卡片

### 数据结构扩展

```typescript
// types/index.ts
export type AiResponseMode = 'empathy' | 'action' | 'perspective';

// stores/emotion-store.ts 新增
responseMode: AiResponseMode;
setResponseMode: (mode: AiResponseMode) => void;
```

### 回应生成逻辑

```typescript
// buildMultiModeResponse.ts
interface ModeResponses {
  empathy: string[];
  action: string[];
  perspective: string[];
}

const modeResponses: Record<EmotionTag | 'default', ModeResponses> = { ... };

export function buildMultiModeResponse(
  tag: EmotionTag,
  content: string,
  mode: AiResponseMode
): string {
  const responses = modeResponses[tag]?.[mode] || modeResponses.default[mode];
  const index = Math.abs(hashCode(content)) % responses.length;
  return responses[index];
}
```

### 模式切换器 UI

```
┌──────────────────────────────────────────┐
│ 🫂 共情倾听  |  💡 微小行动  |  ✨ 视角转换 │  ← 三个 tab
├──────────────────────────────────────────┤
│                                          │
│  "反复思考真的很消耗精力……"              │  ← 回应内容
│                                          │
│  [切换时淡入淡出动画]                     │
└──────────────────────────────────────────┘
```

**设计要点：**
- 三个模式以 pill/tab 样式排列在回应卡片顶部
- 激活模式有渐变背景高亮
- 切换时内容使用 Framer Motion 的 `AnimatePresence` 淡入淡出
- 记住用户偏好，下次结果页自动使用相同模式

## 集成流程

1. 用户提交情绪 → 生成结果页
2. `EmotionResponseCard` 接收 `responseMode` 和对应内容
3. 用户点击切换模式 → `setResponseMode` → 重新生成回应
4. 内容以打字机效果或淡入效果更新

## 状态持久化
- `responseMode` 存入 `emotion-storage`（partialize 中包含）
- 每次打开结果页默认使用上次选择的模式
- 首页无偏好时使用默认值 `'empathy'`

## 验收标准
- 结果页显示三种模式切换按钮
- 切换模式时回应内容正确更新
- 切换时有平滑过渡动画
- 模式偏好被持久化
- 首次使用默认选中"共情倾听"
