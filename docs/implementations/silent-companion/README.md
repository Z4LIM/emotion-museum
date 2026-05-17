# Phase 1 交互增强 - 无声陪伴模式

## 功能定位
- 目标组件：`SubmitEmotionButton` 和首页提交流程
- 功能类型：新增交互模式
- 推荐优先级：P0

## 功能描述
用户可以选择"只是想说出来，不需要建议"模式。在此模式下，AI 不发送文字回应，而是显示"我在听"的动画和偶尔的小信号，营造安静陪伴的氛围。

## 交互流程

### 首页入口

在提交按钮旁边增加一个切换开关：

```
┌────────────────────────────────────────┐
│ 🔇 无声陪伴模式                         │  ← toggle switch
│ "只是想说出来，不需要建议"              │
└────────────────────────────────────────┘
```

### 结果页表现

无声陪伴模式下，结果页的 AI 回应区域变为：

```
┌────────────────────────────────────────┐
│                                        │
│        🫂                              │  ← 大表情
│                                        │
│        我在听...                       │  ← 淡入文字
│                                        │
│   [柔和的呼吸光效]                      │  ← 背景动画
│                                        │
│   ✨  💖  🫂                            │  ← 偶尔飘过的小信号
│                                        │
└────────────────────────────────────────┘
```

### 小信号动画

- 随机间隔（3-8 秒）从卡片底部飘落一个小信号
- 信号类型：✨、💖、🫂、🌿
- 动画：从底部淡入 → 飘到卡片中部 → 淡出消失
- 同时出现不超过 2 个信号

## 技术实现

### 新增文件
- `src/components/result/SilentCompanionPanel.tsx` - 无声陪伴面板
- `src/components/emotion/SilentModeToggle.tsx` - 无声模式切换开关

### 修改文件
- `src/types/index.ts` - 新增 `AiResponseMode` 中添加 `'silent'`
- `src/stores/emotion-store.ts` - 新增 `silentMode` 状态
- `src/pages/HomePage.tsx` - 集成切换开关
- `src/pages/ResultPage.tsx` - 根据模式条件渲染

### 状态扩展

```typescript
// emotion-store.ts
silentMode: boolean;
setSilentMode: (enabled: boolean) => void;
```

### 无声陪伴面板组件

```tsx
interface SilentCompanionPanelProps {
  signals?: string[];  // 可自定义信号 emoji
}
```

**动画实现：**
- 使用 Framer Motion 的 `AnimatePresence` + 随机定时器
- 主呼吸效果：背景光晕以 4 秒周期缓慢缩放
- 小信号：从 `y: 20` 飘到 `y: -40`，同时 `opacity` 从 0 到 0.8 到 0

### 信号生成逻辑

```typescript
const COMPANION_SIGNALS = ['✨', '💖', '🫂', '🌿', '💫', '🤍'];

function useCompanionSignals() {
  const [activeSignals, setActiveSignals] = useState<Signal[]>([]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeSignals.length < 2) {
        const newSignal = {
          id: Date.now(),
          emoji: randomChoice(COMPANION_SIGNALS),
        };
        setActiveSignals(prev => [...prev, newSignal]);
        
        // 3秒后移除
        setTimeout(() => {
          setActiveSignals(prev => prev.filter(s => s.id !== newSignal.id));
        }, 3000);
      }
    }, randomInt(3000, 8000));
    
    return () => clearInterval(interval);
  }, [activeSignals]);
  
  return activeSignals;
}
```

## UI 集成位置

### 首页
在情绪标签选择器和提交按钮之间：

```
[情绪标签选择器]
    ↓
[无声陪伴模式 Toggle]  ← 新增
    ↓
[提交按钮]
```

### 结果页
`EmotionResponseCard` 根据 `silentMode` 条件渲染：
- `silentMode === true` → 渲染 `SilentCompanionPanel`
- `silentMode === false` → 渲染原有的 `EmotionResponseCard` 内容

## 与其他模式的关系

无声陪伴模式和 AI 多模式回应是互斥的：
- 开启无声陪伴 → 不显示模式切换器
- 关闭无声陪伴 → 显示默认模式（或上次选择的模式）

在 store 中通过 `AiResponseMode` 统一管理：
- `'empathy' | 'action' | 'perspective' | 'silent'`
- 选择 `silent` 即开启无声陪伴

## 边界处理
- 无声陪伴模式下仍然显示情绪星图、同频样本等其他内容
- 收藏、再写一次等按钮保持不变
- 提交按钮文案变为："安静地记录下来"（可选）
- 无声模式偏好持久化到 localStorage

## 验收标准
- 首页有无声模式切换开关
- 开启后结果页显示无声陪伴面板
- 小信号动画正常播放
- 切换关闭后恢复正常回应展示
- 模式偏好被正确持久化
