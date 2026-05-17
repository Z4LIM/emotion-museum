# Phase 1 交互增强 - 输入过程 AI 陪伴

## 功能定位
- 目标组件：`EmotionInputBox` 区域
- 功能类型：现有组件增强
- 推荐优先级：P1

## 功能描述
用户输入情绪内容并选择情绪标签后，AI 在输入区域下方非侵入式地显示简短共情提示，让用户在书写过程中就感受到陪伴。

## 交互设计

### 触发时机

```
用户选择情绪标签
    ↓
输入区下方出现共情提示（淡入）
    ↓
提示显示 5-8 秒后淡出（或用户继续输入时淡出）
```

### 共情提示文案

根据选择的情绪标签显示不同文案：

| 标签 | 共情提示文案 |
|------|-------------|
| overthinking | "反复思考的人，往往最认真。慢慢写，我陪着你" |
| anxiety | "不安的时候，不用一个人扛。说出来会好一些" |
| read-guess | "等待的心情很难熬，但你的感受值得被重视" |
| fake-calm | "不必总是那么坚强，这里允许你卸下防备" |
| midnight-emo | "深夜的情绪特别真实，我在这里陪你" |

### 显示位置

```
┌──────────────────────────────────┐
│ [输入框]                          │
│                                  │
│  ┌────────────────────────────┐  │
│  │ 💬 反复思考的人...         │  │  ← 淡入提示
│  └────────────────────────────┘  │
│                                  │
│ [情绪标签选择器]                  │
│ [提交按钮]                        │
└──────────────────────────────────┘
```

## 技术实现

### 新增文件
- `src/components/emotion/AICompanionHint.tsx` - AI 陪伴提示组件
- `src/lib/rules/companionHints.ts` - 共情提示文案配置

### 修改文件
- `src/pages/HomePage.tsx` - 集成陪伴提示到输入区下方
- `src/components/emotion/index.ts` - 导出新增组件

### 组件设计

```tsx
interface AICompanionHintProps {
  selectedTag: EmotionTag | null;
  draftLength: number;      // 用于判断是否已输入内容
}
```

**显示逻辑：**
1. 用户选择了 `selectedTag`
2. 提示从 `opacity: 0, y: 8` 淡入到 `opacity: 1, y: 0`
3. 显示 6 秒后自动淡出（`opacity: 0, y: -4`）
4. 如果用户切换标签，新提示淡入，旧提示淡出
5. 如果用户继续输入（`draftLength` 增加），提示延迟 3 秒后再开始计时

### 状态管理

无需额外的 store 状态，使用组件内部 `useState` + `useEffect`：

```tsx
function AICompanionHint({ selectedTag, draftLength }: AICompanionHintProps) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number>();
  
  useEffect(() => {
    if (!selectedTag) {
      setVisible(false);
      return;
    }
    
    // 切换标签时重新显示
    setVisible(true);
    
    // 设置自动隐藏
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, 6000);
    
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [selectedTag, draftLength]); // draftLength 变化时重置计时
  
  if (!visible || !selectedTag) return null;
  
  const hint = getCompanionHint(selectedTag);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="companion-hint-text"
    >
      <span className="hint-emoji">{hint.emoji}</span>
      <span className="hint-content">{hint.text}</span>
    </motion.div>
  );
}
```

### 文案配置

```typescript
// companionHints.ts
interface CompanionHint {
  emoji: string;
  text: string;
}

const COMPANION_HINTS: Record<EmotionTag, CompanionHint> = {
  'overthinking': {
    emoji: '💭',
    text: '反复思考的人，往往最认真。慢慢写，我陪着你',
  },
  'anxiety': {
    emoji: '🫶',
    text: '不安的时候，不用一个人扛。说出来会好一些',
  },
  'read-guess': {
    emoji: '💌',
    text: '等待的心情很难熬，但你的感受值得被重视',
  },
  'fake-calm': {
    emoji: '🌿',
    text: '不必总是那么坚强，这里允许你卸下防备',
  },
  'midnight-emo': {
    emoji: '🌙',
    text: '深夜的情绪特别真实，我在这里陪你',
  },
};
```

## 与实时反馈气泡的关系

这两个功能互补但不重复：

| 功能 | 触发 | 位置 | 内容 | 持续时间 |
|------|------|------|------|---------|
| 实时反馈气泡 | 输入行为本身 | 输入框右上角浮动 | "我在听..."等状态提示 | 跟随输入状态 |
| AI 陪伴提示 | 选择情绪标签 | 输入框下方 | 针对该情绪的共情语 | 6 秒后自动消失 |

**不重复的保证：**
- 气泡是动态的、跟随输入节奏的"状态反馈"
- 提示是一次性的、针对标签的"情感回应"
- 两者位置不同，不会互相遮挡
- 提示消失后不会再次出现（除非切换标签）

## 样式设计

```css
.companion-hint-text {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  margin-top: 8px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(8px);
  font-size: 13px;
  color: #6b7280;
  border: 1px solid rgba(255, 255, 255, 0.6);
}

.hint-emoji {
  font-size: 16px;
  flex-shrink: 0;
}

.hint-content {
  line-height: 1.5;
}
```

## 边界处理
- 未选择标签时不显示
- 同一条情绪记录中，每个标签的提示只显示一次
- `prefers-reduced-motion` 时简化为无动画淡入
- 移动端文案不溢出容器

## 验收标准
- 选择标签后提示正确淡入
- 6 秒后自动淡出
- 切换标签时旧提示淡出、新提示淡入
- 不同标签显示不同共情文案
- 样式与整体设计一致
