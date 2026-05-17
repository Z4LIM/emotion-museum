# Phase 1 交互增强 - 同频样本互动增强

## 功能定位
- 目标组件：`ResultPage.tsx` 中的 `FrequencySampleGrid`
- 功能类型：现有功能增强
- 推荐优先级：P1

## 功能描述
当前的"同频情绪样本"是静态展示，用户只能被动查看。增加互动能力：点赞（发送温暖）、收藏、显示共鸣计数，让"同频"从单向展示变为双向互动。

## 交互设计

### 样本卡片增强

**原有样式：**
```
┌────────────────────────────┐
│ 😰 内心焦虑                 │
│ "等待面试结果的那几天..."   │
│ —— 某个也曾焦虑的人         │
└────────────────────────────┘
```

**增强后样式：**
```
┌────────────────────────────────────┐
│ 😰 内心焦虑                         │
│                                     │
│ "等待面试结果的那几天..."           │
│                                     │
│ —— 某个也曾焦虑的人                 │
│                                     │
│ ❤️ 247人感受到共鸣   ⭐ 收藏        │  ← 新增互动栏
└────────────────────────────────────┘
```

### 互动功能

| 功能 | 图标 | 行为 | 状态 |
|------|------|------|------|
| 温暖按钮 | ❤️ | 点击发送共鸣，计数+1 | 点击后变实心红心 |
| 收藏 | ⭐ | 收藏到"温暖收藏夹" | 点击后变实心星标 |

### 温暖收藏夹

新增"收藏夹"入口和展示：

**入口位置：**
- 结果页底部收藏区域增加"查看收藏的温暖"链接
- 后续可在 Header 或 Museum 页面增加入口

**收藏夹页面（简单弹窗或侧边抽屉）：**
```
┌──────────────────────────────────────┐
│  ⭐ 温暖收藏夹                         │
│                                      │
│  "你已收藏了 3 份温暖"                 │
│                                      │
│  ┌────────────────────────────────┐  │
│  │ 😰 "等待面试结果的那几天..."   │  │
│  │ ❤️ 248人感受到共鸣             │  │
│  │ 收藏于 2025-01-15              │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │ 🌙 "深夜的情绪总是格外敏锐..." │  │
│  │ ❤️ 183人感受到共鸣             │  │
│  │ 收藏于 2025-01-12              │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

## 技术实现

### 新增文件
- `src/components/frequency/FrequencySampleCardInteractive.tsx` - 互动版样本卡片
- `src/lib/storage/resonance.ts` - 共鸣和收藏的本地存储
- `src/stores/resonance-store.ts` - 共鸣状态管理

### 修改文件
- `src/components/frequency/FrequencySampleCard.tsx` - 或替换为互动版
- `src/components/frequency/FrequencySampleGrid.tsx` - 传递互动回调
- `src/pages/ResultPage.tsx` - 展示收藏夹入口
- `src/types/index.ts` - 新增收藏数据类型

### 数据结构

```typescript
// types/index.ts
export interface ResonanceRecord {
  sampleId: string;
  liked: boolean;        // 是否点过温暖
  likedAt?: string;
  favorited: boolean;    // 是否收藏
  favoritedAt?: string;
}

export interface SavedWarmth {
  id: string;            // 随机 ID
  sampleId: string;      // 关联的样本 ID
  content: string;       // 样本原文
  emotionTag: string;    // 情绪标签
  likedCount: number;    // 共鸣计数
  favoritedAt: string;   // 收藏时间
}

// stores/resonance-store.ts
interface ResonanceStore {
  // 共鸣记录（key = sampleId）
  records: Record<string, ResonanceRecord>;
  // 收藏列表
  savedWarmth: SavedWarmth[];
  
  likeSample: (sampleId: string, content: string, tag: string, currentCount: number) => void;
  unlikeSample: (sampleId: string) => void;
  favoriteSample: (sampleId: string, content: string, tag: string, count: number) => void;
  unfavoriteSample: (sampleId: string) => void;
  isSampleLiked: (sampleId: string) => boolean;
  isSampleFavorited: (sampleId: string) => boolean;
  getLikeCount: (sampleId: string) => number;
}
```

### 共鸣计数

由于是纯本地应用，共鸣计数采用：
- 每个样本预设一个基数（50-300 之间的随机数）
- 用户点击"温暖"后 +1
- 计数持久化到 localStorage

```typescript
// 预设基数（固定，基于 sampleId 的 hash）
function getBaseLikeCount(sampleId: string): number {
  return 50 + (Math.abs(hashCode(sampleId)) % 250);
}

// 实际计数 = 基数 + 用户点赞数
function getDisplayCount(sampleId: string, storeCount: number): number {
  return getBaseLikeCount(sampleId) + storeCount;
}
```

### 互动卡片组件

```tsx
interface FrequencySampleCardInteractiveProps {
  sample: FrequencySample;
}
```

**交互逻辑：**
1. 点击 ❤️ → `likeSample()` → 更新计数 → 按钮变实心
2. 点击 ⭐ → `favoriteSample()` → 加入收藏 → 按钮变实心 + toast 提示
3. 再次点击 ❤️ → 取消点赞（可选，也可设计为不可取消）
4. 再次点击 ⭐ → `unfavoriteSample()` → 移出收藏

### 动画效果

**点赞动画：**
- 点击时 ❤️ 从空心变为实心，带弹性缩放动画
- 同时飘出小爱心粒子（3-5 个，从按钮位置向上飘散）

**收藏动画：**
- 点击时 ⭐ 闪烁一下变为实心
- Toast 提示："已加入收藏温暖小窝 ✨"

## 本地存储

```typescript
// lib/storage/resonance.ts
const RESONANCE_STORAGE_KEY = 'emotion-museum-resonance';

export const resonanceStorage = {
  get(): ResonanceData { ... },
  set(data: ResonanceData): void { ... },
};
```

## 边界处理
- 共鸣计数是本地模拟的，不代表真实用户数
- 如果样本 ID 重复（同一人多次生成同一标签样本），计数不叠加
- 收藏数据与展品数据独立存储
- 移动端按钮大小足够手指点击（min 44x44px）

## 验收标准
- 每个样本卡片显示温暖按钮和收藏按钮
- 点击后状态正确更新
- 收藏后可以在收藏夹中查看
- 共鸣计数正确显示
- 点赞和收藏状态持久化
