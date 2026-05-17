# Phase 1 交互增强 - 进度反馈与里程碑

## 功能定位
- 目标页面：`HomePage.tsx` 首页
- 功能类型：新增反馈机制
- 推荐优先级：P1

## 功能描述
用户记录情绪后，系统给予正向反馈：显示已记录次数、连续记录天数，达到里程碑时播放特殊动画，让用户感受到"成长"和"被看见"。

## 反馈机制

### 首页统计展示

在首页顶部或输入舱下方显示：

```
┌──────────────────────────────────────┐
│ 🌟 你已经记录了 12 份情绪             │
│ 🔥 连续记录 5 天                      │
│                                      │
│ ──🔵──🔵──🔵──🔵──🔵──⚪──⚪──       │  ← 7 天进度条
│                                      │
│ 再记录 2 天，解锁「倾诉者」成就 🎯   │  ← 下一个里程碑提示
└──────────────────────────────────────┘
```

### 里程碑系统

| 里程碑 | 条件 | 奖励 | 动画 |
|--------|------|------|------|
| 🚀 第一步 | 完成第 1 条记录 | 首次记录烟花特效 | 金色粒子散开 |
| 💬 倾诉者 | 连续记录 3 天 | 解锁特殊共情语 | 星光闪烁 |
| 📝 记录者 | 累计记录 10 次 | 解锁情绪统计 | 数字翻牌动画 |
| 🌟 坚持者 | 连续记录 7 天 | 解锁连续周徽章 | 庆祝光效 |
| 🎯 探索者 | 累计记录 30 次 | 解锁深度反思功能 | 全屏粒子 |
| 💎 博物馆长 | 累计记录 100 次 | 特殊称号 | 全屏烟花 |

### 里程碑动画

达成里程碑时，在结果页展示全屏庆祝动画：

```
┌─────────────────────────────────────────┐
│                                         │
│         🎉                              │
│                                         │
│    恭喜解锁「倾诉者」成就               │
│                                         │
│    连续 3 天记录情绪                    │
│    你正在认真地照顾自己                 │
│                                         │
│         ✨   ⭐   ✨                    │
│                                         │
│    [5 秒后自动关闭]                     │
│    [点击任意位置关闭]                    │
└─────────────────────────────────────────┘
```

## 技术实现

### 新增文件
- `src/components/progress/ProgressStatusBar.tsx` - 首页进度条
- `src/components/progress/MilestoneDialog.tsx` - 里程碑弹窗
- `src/lib/rules/milestones.ts` - 里程碑判断逻辑
- `src/stores/progress-store.ts` - 进度和里程碑状态管理

### 修改文件
- `src/pages/HomePage.tsx` - 集成进度条
- `src/pages/ResultPage.tsx` - 触发里程碑弹窗
- `src/types/index.ts` - 新增进度相关类型

### 数据结构

```typescript
// stores/progress-store.ts
interface ProgressStore {
  totalRecords: number;           // 累计记录数
  currentStreak: number;          // 当前连续天数
  longestStreak: number;          // 最长连续天数
  lastRecordDate: string | null;  // 最后记录日期 (YYYY-MM-DD)
  unlockedMilestones: string[];   // 已解锁的里程碑 ID
  justUnlocked: string | null;    // 刚刚解锁的里程碑（用于弹窗）
  
  recordSubmission: () => void;   // 提交时调用
  checkMilestones: () => string[]; // 检查并返回新解锁的里程碑
  reset: () => void;              // 重置（可选）
}

interface Milestone {
  id: string;
  name: string;
  description: string;
  emoji: string;
  condition: (store: ProgressStore) => boolean;
}
```

### 核心逻辑

```typescript
// milestones.ts
const MILESTONES: Milestone[] = [
  {
    id: 'first-step',
    name: '第一步',
    description: '完成了第一条情绪记录',
    emoji: '🚀',
    condition: (store) => store.totalRecords >= 1,
  },
  {
    id: 'speaker',
    name: '倾诉者',
    description: '连续记录 3 天',
    emoji: '💬',
    condition: (store) => store.currentStreak >= 3,
  },
  // ... 更多里程碑
];

function checkMilestones(store: ProgressStore): string[] {
  return MILESTONES
    .filter(m => !store.unlockedMilestones.includes(m.id) && m.condition(store))
    .map(m => m.id);
}
```

### 连续天数计算

```typescript
function updateStreak(store: ProgressStore): { streak: number; longest: number } {
  const today = new Date().toISOString().split('T')[0];
  const lastDate = store.lastRecordDate;
  
  if (!lastDate) {
    return { streak: 1, longest: 1 };
  }
  
  if (lastDate === today) {
    // 今天已经记录过
    return { streak: store.currentStreak, longest: store.longestStreak };
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (lastDate === yesterdayStr) {
    // 连续记录
    const newStreak = store.currentStreak + 1;
    return {
      streak: newStreak,
      longest: Math.max(newStreak, store.longestStreak),
    };
  }
  
  // 中断了，重新开始
  return { streak: 1, longest: store.longestStreak };
}
```

### 进度条组件

```tsx
interface ProgressStatusBarProps {
  totalRecords: number;
  currentStreak: number;
  longestStreak: number;
  nextMilestone?: { name: string; emoji: string; progress: number; target: number };
}
```

**7 天进度条设计：**
- 7 个圆点，代表最近 7 天
- 有记录的日期显示为蓝色实心
- 今天的日期有脉冲光效
- 未来/未记录的日期显示为灰色空心

### 存储

```typescript
// progress-store.ts 的 persist 配置
{
  name: 'emotion-museum-progress',
  partialize: (state) => ({
    totalRecords: state.totalRecords,
    currentStreak: state.currentStreak,
    longestStreak: state.longestStreak,
    lastRecordDate: state.lastRecordDate,
    unlockedMilestones: state.unlockedMilestones,
  }),
}
```

## 与现有流程的集成

### 提交时触发

在 `HomePage.tsx` 的 `handleSubmit` 中：

```typescript
const handleSubmit = () => {
  // ... 现有逻辑
  
  // 记录提交
  const newMilestones = recordSubmission();
  
  if (newMilestones.length > 0) {
    setJustUnlocked(newMilestones[0]); // 弹窗展示第一个
  }
  
  navigate('/result');
};
```

### 结果页展示

`ResultPage.tsx` 检测 `justUnlocked` 状态，如果存在则显示 `MilestoneDialog`。

## 边界处理
- 同一天多次记录不增加连续天数
- 里程碑弹窗 5 秒自动关闭，也可手动关闭
- `prefers-reduced-motion` 时减少粒子动画
- 数据存储独立于展品数据

## 验收标准
- 首页显示累计记录数和连续天数
- 提交后进度正确更新
- 达到里程碑时弹出庆祝动画
- 里程碑状态持久化
- 7 天进度条正确显示记录状态
