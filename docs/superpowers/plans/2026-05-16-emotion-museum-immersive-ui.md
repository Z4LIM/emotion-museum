# Emotion Museum Immersive UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the museum grid with an immersive constellation gallery featuring mood-driven color theming, organic animations, and refined text hierarchy.

**Architecture:** Four-phase incremental approach: Phase 1 updates CSS variables and trims text; Phase 2 creates the ConstellationGallery component suite with coordinate calculation; Phase 3 adds polished motion effects; Phase 4 handles responsive and accessibility concerns. Each phase is independently testable.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS v3, Framer Motion, Zustand

---

## File Structure

### New Files (Phase 1)
- `src/lib/chroma/moodEngine.ts` — Mood color calculation engine
- `src/components/museum/useMoodTheme.ts` — React hook for mood CSS variable injection

### New Files (Phase 2)
- `src/components/museum/ConstellationGallery.tsx` — Main gallery container
- `src/components/museum/ConstellationViewport.tsx` — Pan/zoom viewport
- `src/components/museum/ConstellationNodes.tsx` — Nodes + connections renderer
- `src/components/museum/ConstellationNode.tsx` — Single node with hover/click states
- `src/components/museum/ConstellationConnections.tsx` — SVG connection lines
- `src/components/museum/ConstellationPreview.tsx` — Hover preview bubble
- `src/components/museum/ConstellationDetail.tsx` — Click-to-expand detail panel
- `src/components/museum/ConstellationBackground.tsx` — Star field + particle background
- `src/components/museum/MouseAura.tsx` — Cursor-following glow
- `src/components/museum/useConstellationLayout.ts` — Coordinate calculation hook
- `src/components/museum/index.ts` — Barrel exports
- `src/components/museum/EmptyState.tsx` — Empty constellation state

### New Files (Phase 3)
- `src/components/result/CollectAnimation.tsx` — Collect-to-museum flying animation
- `src/components/emotion/TransitionOverlay.tsx` — Pre-submission transition overlay

### Modified Files
- `src/index.css` — New CSS variables, keyframes, component classes
- `src/components/motion/presets.ts` — New motion tokens
- `src/pages/MuseumPage.tsx` — Replace grid with ConstellationGallery
- `src/pages/HomePage.tsx` — Trim text, update placeholder
- `src/pages/ResultPage.tsx` — Trim text, add collect animation hook
- `src/components/emotion/SubmitEmotionButton.tsx` — Trigger transition overlay
- `src/components/museum/index.ts` — Existing barrel (add new exports)

---

## Phase 1: Color System & Text Refinement

### Task 1: Update CSS Custom Properties

**Files:**
- Modify: `src/index.css` (lines 5-25, `:root` section)

- [ ] **Step 1: Add new CSS variables to `:root`**

Add these variables inside the existing `:root { ... }` block, after the existing variables:

```css
  /* Mood chromatic engine */
  --mood-hue: 260;
  --mood-color: hsl(260, 50%, 90%);
  --mood-glow: hsla(260, 50%, 90%, 0.15);
  --mood-glow-strong: hsla(260, 65%, 85%, 0.25);
  --mood-warm: hsla(280, 60%, 85%, 0.08);
  --mood-saturation: 0.5;
  --mood-warmth: 0.4;
  
  /* Sky gradient (mood-driven) */
  --sky-start: #faf5ff;
  --sky-mid: #f0f4ff;
  --sky-end: #fdf2f8;
  
  /* Glass transparency updates */
  --air: rgba(255,255,255,0.65);
  --mist: rgba(255,255,255,0.35);
  --dew: rgba(200,210,255,0.12);
```

- [ ] **Step 2: Verify no build errors**

Run: `cd d:\hacherthon\emotion-museum && npx vite build`
Expected: Build succeeds with no errors

---

### Task 2: Trim Homepage Text

**Files:**
- Modify: `src/pages/HomePage.tsx`

- [ ] **Step 1: Replace Hero section subtitle**

Find the hero section text (around line 398-402) that says something like "你可以写下此刻...不只是抒发情绪..." and replace with:

```tsx
<p className="text-sm md:text-base text-gray-500 leading-relaxed max-w-md">
  今天，你的情绪是什么颜色的？
</p>
```

- [ ] **Step 2: Remove input舱 explanatory paragraph**

Find the input舱 section (around line 445-447) that has text like "写下、说出或录制你的感受..." and remove the entire paragraph element. The placeholder text on the textarea is sufficient guidance.

- [ ] **Step 3: Update textarea placeholder**

Ensure the textarea placeholder is inviting:

```tsx
<textarea
  placeholder="写下此刻的想法..."
  // ... rest of props
/>
```

- [ ] **Step 4: Verify**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 3: Trim MuseumPage Text

**Files:**
- Modify: `src/pages/MuseumPage.tsx`

- [ ] **Step 1: Replace museum title and description**

Replace the existing title/description section with:

```tsx
<div className="text-center mb-8">
  <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-2">
    情绪星座
  </h1>
  <p className="text-sm text-gray-400">
    {exhibits.length > 0 ? `${exhibits.length} 颗星` : '等待你的第一颗星星'}
  </p>
</div>
```

- [ ] **Step 2: Remove filter explanation text**

Find any text that says "按情绪筛选" or similar explanation and remove it. The filter chips are self-explanatory.

- [ ] **Step 3: Verify**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 4: Trim ResultPage Text

**Files:**
- Modify: `src/pages/ResultPage.tsx`

- [ ] **Step 1: Remove star map feature explanation cards**

Find the section with three cards explaining the star map features (around line 94-111) that describe "漂浮文本/流动牵引/缓慢漂移" and remove the entire section. The star map is visually self-explanatory.

- [ ] **Step 2: Verify**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 5: Create Mood Engine

**Files:**
- Create: `src/lib/chroma/moodEngine.ts`

- [ ] **Step 1: Create mood engine file**

```typescript
// src/lib/chroma/moodEngine.ts
import { EmotionExhibit, EmotionTag } from '../../types';

export interface MoodState {
  hue: number;
  saturation: number;
  lightness: number;
  warmth: number;
}

const EMOTION_HUE: Record<string, number> = {
  'sadness': 260,
  'anxiety': 30,
  'anger': 0,
  'calm': 210,
  'joy': 45,
  'longing': 330,
};

const WARM_HUES = [0, 30, 45, 330];

function mixHue(h1: number, h2: number, ratio: number): number {
  let diff = h2 - h1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return ((h1 + diff * ratio) % 360 + 360) % 360;
}

export function calculateMood(exhibits: EmotionExhibit[]): MoodState {
  const active = exhibits.filter(e => e.status === 'active');
  if (active.length === 0) {
    return { hue: 260, saturation: 0.5, lightness: 0.90, warmth: 0.4 };
  }

  const now = Date.now();
  const weights = active.map(e => {
    const ageHours = (now - new Date(e.createdAt).getTime()) / (1000 * 60 * 60);
    const timeWeight = Math.exp(-ageHours / 72);
    return { tag: e.emotionTag, weight: timeWeight + 1 };
  });

  const tagScores: Record<string, number> = {};
  weights.forEach(w => { tagScores[w.tag] = (tagScores[w.tag] || 0) + w.weight; });

  const sorted = Object.entries(tagScores).sort((a, b) => b[1] - a[1]);
  const [top1, top2] = sorted;

  const hue1 = EMOTION_HUE[top1[0]] ?? 260;
  const hue2 = top2 ? (EMOTION_HUE[top2[0]] ?? hue1) : hue1;
  const ratio = top2 ? top2[1] / (top1[1] + top2[1]) : 0;

  const hue = mixHue(hue1, hue2, ratio);

  const totalWeight = sorted.reduce((s, x) => s + x[1], 0);
  const diversity = sorted.length <= 1 ? 1 : top1[1] / totalWeight;
  const saturation = 0.35 + diversity * 0.35;

  const isWarm = WARM_HUES.some(h => Math.abs(hue - h) < 45 || Math.abs(hue - h - 360) < 45);
  const warmth = isWarm ? 0.6 + Math.sin(hue * Math.PI / 180) * 0.4 : 0.2;

  return { hue, saturation, lightness: 0.90, warmth };
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 6: Create useMoodTheme Hook

**Files:**
- Create: `src/components/museum/useMoodTheme.ts`

- [ ] **Step 1: Create hook file**

```typescript
// src/components/museum/useMoodTheme.ts
import { useEffect } from 'react';
import { EmotionExhibit } from '../../types';
import { calculateMood } from '../../lib/chroma/moodEngine';

export function useMoodTheme(exhibits: EmotionExhibit[]) {
  useEffect(() => {
    const mood = calculateMood(exhibits);
    const root = document.documentElement;

    root.style.setProperty('--mood-hue', `${mood.hue}`);
    root.style.setProperty('--mood-color', `hsl(${mood.hue}, ${mood.saturation * 100}%, ${mood.lightness * 100}%)`);
    root.style.setProperty('--mood-glow', `hsla(${mood.hue}, ${mood.saturation * 100}%, ${mood.lightness * 100}%, 0.15)`);
    root.style.setProperty('--mood-glow-strong', `hsla(${mood.hue}, ${(mood.saturation + 0.15) * 100}%, ${(mood.lightness - 0.05) * 100}%, 0.25)`);
    root.style.setProperty('--mood-warm', mood.warmth > 0.5
      ? `hsla(${mood.hue + 20}, 60%, 85%, 0.08)`
      : `hsla(${mood.hue - 20}, 50%, 80%, 0.06)`);
    root.style.setProperty('--mood-saturation', `${mood.saturation}`);
    root.style.setProperty('--mood-warmth', `${mood.warmth}`);

    root.style.setProperty('--sky-start', `hsl(${mood.hue}, ${mood.saturation * 60}%, 97%)`);
    root.style.setProperty('--sky-mid', `hsl(${(mood.hue + 30) % 360}, ${mood.saturation * 50}%, 96%)`);
    root.style.setProperty('--sky-end', `hsl(${(mood.hue + 60) % 360}, ${mood.saturation * 55}%, 96.5%)`);

  }, [exhibits]);
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 7: Commit Phase 1

- [ ] **Step 1: Commit**

```bash
cd d:\hacherthon\emotion-museum
git add src/index.css src/pages/HomePage.tsx src/pages/MuseumPage.tsx src/pages/ResultPage.tsx src/lib/chroma/moodEngine.ts src/components/museum/useMoodTheme.ts
git commit -m "feat(ui): update color system, trim text, add mood engine"
```

---

## Phase 2: Constellation Gallery

### Task 8: Create Coordinate Layout Hook

**Files:**
- Create: `src/components/museum/useConstellationLayout.ts`

- [ ] **Step 1: Create layout hook**

```typescript
// src/components/museum/useConstellationLayout.ts
import { useMemo } from 'react';
import { EmotionExhibit, EmotionTag } from '../../types';

export interface LayoutNode {
  id: string;
  emotionTag: EmotionTag;
  x: number;
  y: number;
  radius: number;
  opacity: number;
  createdAt: string;
  content: string;
}

export interface LayoutConnection {
  from: string;
  to: string;
  opacity: number;
  type: 'same-emotion' | 'resonance';
}

const EMOTION_ORBITS: Record<string, { angle: number; orbitRadius: number }> = {
  'sadness':   { angle: 270, orbitRadius: 220 },
  'anxiety':   { angle: 40,  orbitRadius: 260 },
  'anger':     { angle: 130, orbitRadius: 240 },
  'calm':      { angle: 180, orbitRadius: 200 },
  'joy':       { angle: 90,  orbitRadius: 180 },
  'longing':   { angle: 230, orbitRadius: 280 },
};

const EMOTION_ADJACENCY: Record<string, string[]> = {
  'sadness': ['longing', 'calm'],
  'anxiety': ['anger', 'sadness'],
  'anger': ['anxiety'],
  'calm': ['sadness', 'joy'],
  'joy': ['calm', 'longing'],
  'longing': ['sadness', 'joy'],
};

export function useConstellationLayout(exhibits: EmotionExhibit[]) {
  return useMemo(() => {
    if (exhibits.length === 0) {
      return { nodes: [] as LayoutNode[], connections: [] as LayoutConnection[], bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0 } };
    }

    const sorted = [...exhibits].sort((a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const earliest = new Date(sorted[0].createdAt).getTime();
    const latest = new Date(sorted[sorted.length - 1].createdAt).getTime();
    const timeRange = latest - earliest || 1;

    const groups: Record<string, typeof sorted> = {};
    sorted.forEach(e => {
      if (!groups[e.emotionTag]) groups[e.emotionTag] = [];
      groups[e.emotionTag]!.push(e);
    });

    const nodes: LayoutNode[] = [];

    Object.entries(groups).forEach(([tag, groupExhibits]) => {
      const orbit = EMOTION_ORBITS[tag];
      if (!orbit) return;

      groupExhibits.forEach((exhibit, index) => {
        const timeProgress = (new Date(exhibit.createdAt).getTime() - earliest) / timeRange;
        const arcSpread = (index / (groupExhibits.length - 1 || 1) - 0.5) * 30;
        const angle = (orbit.angle + arcSpread) * Math.PI / 180;
        const distance = orbit.orbitRadius + timeProgress * 80;
        const jitterX = Math.sin(index * 3.7) * 15;
        const jitterY = Math.cos(index * 2.3) * 15;

        const x = Math.cos(angle) * distance + jitterX;
        const y = Math.sin(angle) * distance + jitterY;
        const radius = 14 + Math.min(exhibit.content.length / 20, 10);

        nodes.push({
          id: exhibit.id,
          emotionTag: exhibit.emotionTag as EmotionTag,
          x, y, radius, opacity: 1,
          createdAt: exhibit.createdAt,
          content: exhibit.content,
        });
      });
    });

    const connections: LayoutConnection[] = [];
    nodes.forEach((nodeA, i) => {
      nodes.slice(i + 1).forEach(nodeB => {
        if (nodeA.emotionTag === nodeB.emotionTag) {
          connections.push({ from: nodeA.id, to: nodeB.id, opacity: 0.25, type: 'same-emotion' });
        } else if (EMOTION_ADJACENCY[nodeA.emotionTag]?.includes(nodeB.emotionTag)) {
          connections.push({ from: nodeA.id, to: nodeB.id, opacity: 0.08, type: 'resonance' });
        }
      });
    });

    const allX = nodes.map(n => n.x);
    const allY = nodes.map(n => n.y);
    const margin = 100;
    const bounds = {
      minX: Math.min(...allX) - margin,
      maxX: Math.max(...allX) + margin,
      minY: Math.min(...allY) - margin,
      maxY: Math.max(...allY) + margin,
    };

    return { nodes, connections, bounds };
  }, [exhibits]);
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 9: Create ConstellationNode Component

**Files:**
- Create: `src/components/museum/ConstellationNode.tsx`

- [ ] **Step 1: Create node component**

```tsx
// src/components/museum/ConstellationNode.tsx
import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { EmotionTag } from '../../types';

const EMOTION_COLORS: Record<EmotionTag, string> = {
  'sadness': '#a78bfa',
  'anxiety': '#fb923c',
  'anger': '#f87171',
  'calm': '#60a5fa',
  'joy': '#fbbf24',
  'longing': '#f472b6',
};

interface Props {
  id: string;
  x: number;
  y: number;
  radius: number;
  emotionTag: EmotionTag;
  opacity: number;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

export function ConstellationNode({ id, x, y, radius, emotionTag, opacity, isHovered, isSelected, onHover, onSelect }: Props) {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const color = EMOTION_COLORS[emotionTag];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = (e.target as HTMLElement).parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - rect.left - rect.width / 2) * 0.03;
    const dy = (e.clientY - rect.top - rect.height / 2) * 0.03;
    setMouseOffset({ x: Math.max(-8, Math.min(8, dx)), y: Math.max(-8, Math.min(8, dy)) });
  }, []);

  return (
    <motion.div
      className="constellation-node absolute cursor-pointer"
      style={{
        left: x + mouseOffset.x,
        top: y + mouseOffset.y,
        transform: 'translate(-50%, -50%)',
        opacity,
      }}
      animate={{
        scale: isHovered ? 1.6 : isSelected ? 1.3 : 1,
        filter: isHovered ? 'brightness(1.2)' : 'brightness(1)',
      }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onSelect(isSelected ? null : id)}
      onMouseMove={handleMouseMove}
    >
      <div
        className="node-aura"
        style={{
          width: radius * 3,
          height: radius * 3,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color}33 0%, transparent 70%)`,
          animation: 'exhibit-breathe 8s ease-in-out infinite',
        }}
      />
      <div
        className="node-core"
        style={{
          width: radius * 2,
          height: radius * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 35%, ${color}dd, ${color}88 60%, transparent 100%)`,
          boxShadow: `0 0 ${radius}px ${color}66, 0 0 ${radius * 2}px ${color}22`,
        }}
      />
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 10: Create ConstellationConnections Component

**Files:**
- Create: `src/components/museum/ConstellationConnections.tsx`

- [ ] **Step 1: Create connections component**

```tsx
// src/components/museum/ConstellationConnections.tsx
import { LayoutConnection, LayoutNode } from './useConstellationLayout';

interface Props {
  connections: LayoutConnection[];
  nodes: LayoutNode[];
}

export function ConstellationConnections({ connections, nodes }: Props) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  return (
    <svg className="absolute inset-0 pointer-events-none" style={{ overflow: 'visible' }}>
      {connections.map((conn, i) => {
        const from = nodeMap.get(conn.from);
        const to = nodeMap.get(conn.to);
        if (!from || !to) return null;

        const mx = (from.x + to.x) / 2;
        const my = (from.y + to.y) / 2;
        const cx = mx + Math.sin(i * 1.7) * 30;
        const cy = my + Math.cos(i * 2.3) * 30;

        return (
          <path
            key={`${conn.from}-${conn.to}`}
            d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
            fill="none"
            stroke={`hsla(var(--mood-hue), 40%, 70%, ${conn.opacity})`}
            strokeWidth={conn.type === 'same-emotion' ? 1 : 0.5}
          />
        );
      })}
    </svg>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 11: Create ConstellationPreview Component

**Files:**
- Create: `src/components/museum/ConstellationPreview.tsx`

- [ ] **Step 1: Create preview component**

```tsx
// src/components/museum/ConstellationPreview.tsx
import { motion } from 'framer-motion';
import { EmotionExhibit, EmotionTag } from '../../types';
import { LayoutNode } from './useConstellationLayout';

const EMOJI_MAP: Record<EmotionTag, string> = {
  'sadness': '🌧',
  'anxiety': '🌀',
  'anger': '🔥',
  'calm': '🌊',
  'joy': '☀️',
  'longing': '🌙',
};

interface Props {
  node: LayoutNode;
  exhibit: EmotionExhibit;
}

export function ConstellationPreview({ node, exhibit }: Props) {
  const emoji = EMOJI_MAP[node.emotionTag];
  const preview = exhibit.content.slice(0, 40) + (exhibit.content.length > 40 ? '...' : '');
  const date = new Date(exhibit.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

  return (
    <motion.div
      className="constellation-preview fixed z-50 pointer-events-none"
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 5 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        left: node.x + 40,
        top: node.y - 60,
      }}
    >
      <div className="glass-card rounded-2xl px-4 py-3 max-w-[200px]">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xl">{emoji}</span>
          <span className="text-xs text-gray-400">{date}</span>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">{preview}</p>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 12: Create ConstellationDetail Component

**Files:**
- Create: `src/components/museum/ConstellationDetail.tsx`

- [ ] **Step 1: Create detail component**

```tsx
// src/components/museum/ConstellationDetail.tsx
import { motion } from 'framer-motion';
import { EmotionExhibit, EmotionTag } from '../../types';
import { LayoutNode } from './useConstellationLayout';

const EMOJI_MAP: Record<EmotionTag, string> = {
  'sadness': '🌧',
  'anxiety': '🌀',
  'anger': '🔥',
  'calm': '🌊',
  'joy': '☀️',
  'longing': '🌙',
};

interface Props {
  node: LayoutNode;
  exhibit: EmotionExhibit;
  onClose: () => void;
}

export function ConstellationDetail({ node, exhibit, onClose }: Props) {
  const emoji = EMOJI_MAP[node.emotionTag];
  const date = new Date(exhibit.createdAt).toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <motion.div
      className="constellation-detail fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <motion.div
        className="relative glass-panel rounded-[32px] max-w-lg w-full mx-4 p-8 max-h-[80vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center mb-6">
          <p className="text-5xl mb-2">{emoji}</p>
          <p className="text-sm text-gray-400">{date}</p>
        </div>

        <div className="text-base leading-8 text-gray-200 mb-8 whitespace-pre-wrap">
          {exhibit.content}
        </div>

        {exhibit.aiResponse && (
          <div className="border-t border-white/10 pt-6">
            <p className="text-xs text-gray-500 mb-3">共鸣回应</p>
            <p className="text-sm leading-7 text-gray-300 italic">{exhibit.aiResponse}</p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-8 w-full py-3 rounded-full text-sm text-gray-400 hover:text-white transition-colors"
        >
          返回星座
        </button>
      </motion.div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 13: Create ConstellationViewport Component

**Files:**
- Create: `src/components/museum/ConstellationViewport.tsx`

- [ ] **Step 1: Create viewport component**

```tsx
// src/components/museum/ConstellationViewport.tsx
import { useRef, useCallback, useState } from 'react';

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface Props {
  zoom: number;
  pan: { x: number; y: number };
  onZoomChange: (zoom: number) => void;
  onPanChange: (pan: { x: number; y: number }) => void;
  bounds: Bounds;
  children: React.ReactNode;
}

export function ConstellationViewport({ zoom, pan, onZoomChange, onPanChange, bounds, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [touchStartDist, setTouchStartDist] = useState<number | null>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    onPanChange({ x: pan.x + dx, y: pan.y + dy });
  }, [pan, onPanChange]);

  const handleMouseUp = useCallback(() => { isDragging.current = false; }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.92 : 1.08;
    const newZoom = Math.max(0.3, Math.min(3, zoom * delta));
    onZoomChange(newZoom);
  }, [zoom, onZoomChange]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      setTouchStartDist(Math.sqrt(dx * dx + dy * dy));
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDist !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const scale = dist / touchStartDist;
      onZoomChange(Math.max(0.3, Math.min(3, zoom * scale)));
      setTouchStartDist(dist);
    }
  }, [zoom, touchStartDist, onZoomChange]);

  const handleTouchEnd = useCallback(() => { setTouchStartDist(null); }, []);

  return (
    <div
      ref={containerRef}
      className="constellation-viewport absolute inset-0"
      style={{ cursor: isDragging.current ? 'grabbing' : 'grab' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="constellation-content"
        style={{
          transform: `translate(calc(50% + ${pan.x}px), calc(50% + ${pan.y}px)) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: isDragging.current ? 'none' : 'transform 0.1s ease-out',
        }}
      >
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 14: Create ConstellationBackground Component

**Files:**
- Create: `src/components/museum/ConstellationBackground.tsx`

- [ ] **Step 1: Create background component**

```tsx
// src/components/museum/ConstellationBackground.tsx
import { useMemo } from 'react';

interface Star {
  id: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  delay: number;
  duration: number;
}

interface Props {
  nodes: Array<{ x: number; y: number }>;
}

export function ConstellationBackground({ nodes: _nodes }: Props) {
  const stars = useMemo<Star[]>(() => {
    const result: Star[] = [];
    for (let i = 0; i < 250; i++) {
      result.push({
        id: `bg-star-${i}`,
        x: (Math.random() - 0.5) * 2000,
        y: (Math.random() - 0.5) * 2000,
        size: 1 + Math.random() * 1.5,
        opacity: 0.08 + Math.random() * 0.22,
        delay: Math.random() * 10,
        duration: 8 + Math.random() * 12,
      });
    }
    return result;
  }, []);

  const particles = useMemo(() => {
    const result = [];
    for (let i = 0; i < 40; i++) {
      result.push({
        id: `particle-${i}`,
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1600,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 5,
        duration: 12 + Math.random() * 8,
      });
    }
    return result;
  }, []);

  return (
    <div className="constellation-background absolute inset-0 pointer-events-none overflow-hidden">
      {stars.map(star => (
        <div
          key={star.id}
          className="bg-star absolute rounded-full"
          style={{
            left: `calc(50% + ${star.x}px)`,
            top: `calc(50% + ${star.y}px)`,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            animation: `twinkle-soft ${star.duration}s ease-in-out ${star.delay}s infinite`,
            background: 'white',
          }}
        />
      ))}

      {particles.map(p => (
        <div
          key={p.id}
          className="bg-particle absolute rounded-full"
          style={{
            left: `calc(50% + ${p.x}px)`,
            top: `calc(50% + ${p.y}px)`,
            width: p.size,
            height: p.size,
            background: 'hsla(var(--mood-hue), 50%, 80%, 0.25)',
            animation: `dust-drift ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}

      <div
        className="nebula-layer absolute"
        style={{
          width: 800,
          height: 800,
          left: 'calc(50% - 400px)',
          top: 'calc(50% - 400px)',
          background: 'radial-gradient(circle, hsla(var(--mood-hue), 40%, 85%, 0.06) 0%, transparent 70%)',
          animation: 'nebula-shift 16s ease-in-out infinite',
        }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 15: Create MouseAura Component

**Files:**
- Create: `src/components/museum/MouseAura.tsx`

- [ ] **Step 1: Create mouse aura component**

```tsx
// src/components/museum/MouseAura.tsx

interface Props {
  x: number;
  y: number;
}

export function MouseAura({ x, y }: Props) {
  return (
    <div
      className="mouse-aura fixed pointer-events-none z-40"
      style={{
        left: x - 120,
        top: y - 120,
        width: 240,
        height: 240,
        background: 'radial-gradient(circle, hsla(var(--mood-hue), 60%, 85%, 0.06) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(20px)',
        transition: 'left 0.3s ease-out, top 0.3s ease-out',
      }}
    />
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 16: Create ConstellationNodes Container

**Files:**
- Create: `src/components/museum/ConstellationNodes.tsx`

- [ ] **Step 1: Create nodes container component**

```tsx
// src/components/museum/ConstellationNodes.tsx
import { LayoutNode, LayoutConnection } from './useConstellationLayout';
import { ConstellationNode } from './ConstellationNode';
import { ConstellationConnections } from './ConstellationConnections';

interface Props {
  nodes: LayoutNode[];
  connections: LayoutConnection[];
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

export function ConstellationNodes({ nodes, connections, hoveredId, selectedId, onHover, onSelect }: Props) {
  return (
    <>
      <ConstellationConnections connections={connections} nodes={nodes} />
      {nodes.map(node => (
        <ConstellationNode
          key={node.id}
          id={node.id}
          x={node.x}
          y={node.y}
          radius={node.radius}
          emotionTag={node.emotionTag}
          opacity={node.opacity}
          isHovered={node.id === hoveredId}
          isSelected={node.id === selectedId}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 17: Create ConstellationGallery Main Component

**Files:**
- Create: `src/components/museum/ConstellationGallery.tsx`

- [ ] **Step 1: Create gallery main component**

```tsx
// src/components/museum/ConstellationGallery.tsx
import { useState, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useMuseumStore } from '../../stores/museum-store';
import { useMoodTheme } from './useMoodTheme';
import { useConstellationLayout } from './useConstellationLayout';
import { ConstellationViewport } from './ConstellationViewport';
import { ConstellationNodes } from './ConstellationNodes';
import { ConstellationBackground } from './ConstellationBackground';
import { ConstellationPreview } from './ConstellationPreview';
import { ConstellationDetail } from './ConstellationDetail';
import { MouseAura } from './MouseAura';
import { EmptyState } from './EmptyState';

export function ConstellationGallery() {
  const exhibits = useMuseumStore(s => s.exhibits.filter(e => e.status === 'active'));
  const filterTag = useMuseumStore(s => s.filterTag);

  useMoodTheme(exhibits);
  const { nodes, connections, bounds } = useConstellationLayout(exhibits);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  const visibleNodes = useMemo(() => {
    if (!filterTag) return nodes;
    return nodes.map(n => ({
      ...n,
      opacity: n.emotionTag === filterTag ? 1 : 0.12,
    }));
  }, [nodes, filterTag]);

  const hoveredNode = visibleNodes.find(n => n.id === hoveredId);
  const selectedNode = visibleNodes.find(n => n.id === selectedId);
  const exhibitsMap = useMemo(() => new Map(exhibits.map(e => [e.id, e])), [exhibits]);

  if (exhibits.length === 0) {
    return <EmptyState />;
  }

  return (
    <div
      className="constellation-canvas relative w-full h-[calc(100vh-4rem)] overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      <ConstellationBackground nodes={visibleNodes} />

      <ConstellationViewport
        zoom={zoom}
        pan={pan}
        onZoomChange={setZoom}
        onPanChange={setPan}
        bounds={bounds}
      >
        <ConstellationNodes
          nodes={visibleNodes}
          connections={connections}
          hoveredId={hoveredId}
          selectedId={selectedId}
          onHover={setHoveredId}
          onSelect={setSelectedId}
        />
      </ConstellationViewport>

      <AnimatePresence>
        {hoveredNode && !selectedId && exhibitsMap.get(hoveredId) && (
          <ConstellationPreview
            node={hoveredNode}
            exhibit={exhibitsMap.get(hoveredId)!}
          />
        )}
        {selectedId && selectedNode && exhibitsMap.get(selectedId) && (
          <ConstellationDetail
            node={selectedNode}
            exhibit={exhibitsMap.get(selectedId)!}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>

      <MouseAura x={mousePos.x} y={mousePos.y} />
    </div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 18: Create EmptyState Component

**Files:**
- Create: `src/components/museum/EmptyState.tsx`

- [ ] **Step 1: Create empty state component**

```tsx
// src/components/museum/EmptyState.tsx
import { Link } from 'react-router-dom';
import { FadeIn } from '../motion';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <FadeIn preset="home">
        <p className="text-6xl mb-6">🌌</p>
        <h2 className="text-2xl font-bold gradient-text mb-3">
          等待你的第一颗星星
        </h2>
        <p className="text-sm text-gray-400 mb-8">
          记录一段情绪，安放一颗星辰
        </p>
        <Link
          to="/"
          className="btn-primary inline-block"
        >
          开始记录
        </Link>
      </FadeIn>
    </div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 19: Create Barrel Export

**Files:**
- Create: `src/components/museum/index.ts`

- [ ] **Step 1: Create index file**

```typescript
// src/components/museum/index.ts
export { ConstellationGallery } from './ConstellationGallery';
export { EmptyState } from './EmptyState';
export { useMoodTheme } from './useMoodTheme';
export { useConstellationLayout } from './useConstellationLayout';
export { ConstellationViewport } from './ConstellationViewport';
export { ConstellationNodes } from './ConstellationNodes';
export { ConstellationNode } from './ConstellationNode';
export { ConstellationConnections } from './ConstellationConnections';
export { ConstellationPreview } from './ConstellationPreview';
export { ConstellationDetail } from './ConstellationDetail';
export { ConstellationBackground } from './ConstellationBackground';
export { MouseAura } from './MouseAura';
```

---

### Task 20: Replace MuseumPage Grid with ConstellationGallery

**Files:**
- Modify: `src/pages/MuseumPage.tsx`

- [ ] **Step 1: Replace MuseumPage content**

Replace the entire MuseumPage component body. The new version should:

```tsx
// src/pages/MuseumPage.tsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMuseumStore } from '../stores/museum-store';
import { EMOTION_TAGS, EmotionTag } from '../types';
import { ConstellationGallery } from '../components/museum';
import { FadeIn, StaggerChildren } from '../components/motion';

const EMOJI_MAP: Record<EmotionTag, string> = {
  'sadness': '🌧',
  'anxiety': '🌀',
  'anger': '🔥',
  'calm': '🌊',
  'joy': '☀️',
  'longing': '🌙',
};

export default function MuseumPage() {
  const exhibits = useMuseumStore(s => s.exhibits);
  const filterTag = useMuseumStore(s => s.filterTag);
  const setFilterTag = useMuseumStore(s => s.setFilterTag);
  const loadExhibits = useMuseumStore(s => s.loadExhibits);

  useEffect(() => { loadExhibits(); }, [loadExhibits]);

  const activeExhibits = exhibits.filter(e => e.status === 'active');

  return (
    <div className="museum-page px-4 py-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-2">
          情绪星座
        </h1>
        <p className="text-sm text-gray-400">
          {activeExhibits.length > 0 ? `${activeExhibits.length} 颗星` : '等待你的第一颗星星'}
        </p>
      </div>

      {/* Filter chips */}
      {activeExhibits.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button
            onClick={() => setFilterTag(null)}
            className={`museum-filter-chip px-4 py-1.5 rounded-full text-sm transition-all ${
              !filterTag
                ? 'bg-white/20 text-white shadow-sm'
                : 'bg-white/8 text-gray-400 hover:text-white'
            }`}
          >
            全部
          </button>
          {EMOTION_TAGS.map(tag => (
            <button
              key={tag}
              onClick={() => setFilterTag(filterTag === tag ? null : tag)}
              className={`museum-filter-chip px-4 py-1.5 rounded-full text-sm transition-all ${
                filterTag === tag
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'bg-white/8 text-gray-400 hover:text-white'
              }`}
            >
              {EMOJI_MAP[tag as EmotionTag]} {tag}
            </button>
          ))}
        </div>
      )}

      {/* Constellation gallery or empty state */}
      <ConstellationGallery />

      {/* Footer link */}
      <div className="text-center mt-8">
        <Link to="/" className="text-sm text-gray-400 hover:text-white transition-colors">
          ← 记录新的情绪
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 21: Commit Phase 2

- [ ] **Step 1: Commit**

```bash
cd d:\hacherthon\emotion-museum
git add src/components/museum/ src/pages/MuseumPage.tsx src/lib/chroma/moodEngine.ts src/components/museum/useMoodTheme.ts
git commit -m "feat(ui): implement constellation gallery with mood-driven layout"
```

---

## Phase 3: Motion Polish

### Task 22: Update Motion Presets

**Files:**
- Modify: `src/components/motion/presets.ts`

- [ ] **Step 1: Add new motion tokens**

Add these entries to the existing `motionTokens` object:

```typescript
export const motionTokens = {
  easing: {
    soft: [0.22, 1, 0.36, 1] as const,
    glide: [0.16, 1, 0.3, 1] as const,
    breathe: [0.25, 0.46, 0.45, 0.94] as const,
    drift: [0.16, 1, 0.3, 1] as const,
    fly: [0.22, 1, 0.36, 1] as const,
  },
  reveal: {
    home: { duration: 0.72, distance: 28, delayStep: 0.08, blur: 10 } as const,
    result: { duration: 0.82, distance: 34, delayStep: 0.12, blur: 14 } as const,
    secondary: { duration: 0.62, distance: 22, delayStep: 0.06, blur: 8 } as const,
    constellation: { duration: 1.2, distance: 0, delayStep: 0.15, blur: 8 } as const,
  },
  stagger: {
    home: { staggerChildren: 0.1, delayChildren: 0.08 } as const,
    result: { staggerChildren: 0.16, delayChildren: 0.12 } as const,
    secondary: { staggerChildren: 0.08, delayChildren: 0.05 } as const,
    constellation: { staggerChildren: 0.1, delayChildren: 0.2 } as const,
  },
  float: {
    gentle: { duration: 8, y: 10, x: 0, scale: 0.02, opacity: [0.92, 1, 0.94] } as const,
    orbital: { duration: 10, y: 14, x: 8, scale: 0.03, opacity: [0.9, 1, 0.92] } as const,
    spotlight: { duration: 6.8, y: 8, x: 0, scale: 0.04, opacity: [0.88, 1, 0.9] } as const,
    constellation: { duration: 15, y: 18, x: 12, scale: 0.04, opacity: [0.85, 1, 0.88] } as const,
  },
} as const;
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 23: Add New CSS Keyframes

**Files:**
- Modify: `src/index.css` (append to the `@keyframes` section)

- [ ] **Step 1: Append new keyframes**

Add these to the end of the CSS file, in the `@keyframes` section:

```css
/* Constellation: dust drift */
@keyframes dust-drift {
  0%, 100% {
    transform: translate(0, 0) scale(1);
    opacity: 0.3;
  }
  25% {
    transform: translate(15px, -20px) scale(1.1);
    opacity: 0.5;
  }
  50% {
    transform: translate(-8px, -35px) scale(0.9);
    opacity: 0.2;
  }
  75% {
    transform: translate(22px, -12px) scale(1.05);
    opacity: 0.4;
  }
}

/* Constellation: exhibit breathe */
@keyframes exhibit-breathe {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1);
  }
  50% {
    transform: scale(1.015);
    filter: brightness(1.04);
  }
}

/* Constellation: star twinkle */
@keyframes twinkle-soft {
  0%, 100% {
    opacity: 0.28;
    transform: scale(0.82);
  }
  50% {
    opacity: 1;
    transform: scale(1.18);
  }
}

/* Constellation: nebula shift */
@keyframes nebula-shift {
  0%, 100% {
    opacity: 0.62;
    filter: blur(24px);
  }
  50% {
    opacity: 0.86;
    filter: blur(30px);
  }
}

/* Constellation: canvas background */
.constellation-canvas {
  background: linear-gradient(
    180deg,
    var(--sky-start) 0%,
    var(--sky-mid) 52%,
    var(--sky-end) 100%
  );
}

/* Constellation: museum filter chip */
.museum-filter-chip {
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,0.12);
}

/* Reduced motion: respect user preference */
@media (prefers-reduced-motion: reduce) {
  .constellation-canvas *,
  .bg-star,
  .bg-particle,
  .node-aura,
  .node-core {
    animation: none !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 2: Verify build**

Run: `cd d:\hacherthon\emotion-museum && npx vite build`
Expected: Build succeeds

---

### Task 24: Create CollectAnimation Component

**Files:**
- Create: `src/components/result/CollectAnimation.tsx`

- [ ] **Step 1: Create collect animation component**

```tsx
// src/components/result/CollectAnimation.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface Props {
  isActive: boolean;
  onComplete: () => void;
  startRect: DOMRect | null;
}

export function CollectAnimation({ isActive, onComplete, startRect }: Props) {
  const [phase, setPhase] = useState<'idle' | 'flying' | 'arrived' | 'done'>('idle');

  useEffect(() => {
    if (!isActive || !startRect) return;
    setPhase('flying');

    const t1 = setTimeout(() => setPhase('arrived'), 1800);
    const t2 = setTimeout(() => { setPhase('done'); onComplete(); }, 3200);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isActive, startRect, onComplete]);

  if (phase === 'idle' || phase === 'done' || !startRect) return null;

  return (
    <AnimatePresence>
      {phase === 'flying' && (
        <motion.div
          className="collect-orb fixed z-[100] pointer-events-none"
          style={{
            left: startRect.left + startRect.width / 2,
            top: startRect.top + startRect.height / 2,
          }}
          animate={{
            x: 0,
            y: -window.innerHeight * 0.6,
            scale: [1, 1.5, 0.6, 0.3],
            opacity: [1, 1, 0.8, 0],
          }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="w-6 h-6 rounded-full"
            style={{
              background: 'radial-gradient(circle, #a78bfa, #9168ff88)',
              boxShadow: '0 0 20px #a78bfa88, 0 0 40px #9168ff44',
            }}
          />
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: '#a78bfa66',
                left: '50%',
                top: '50%',
              }}
              animate={{
                x: (Math.sin(i * 2.1) * 20),
                y: Math.cos(i * 1.7) * 15 + 10,
                scale: [1, 0],
                opacity: [0.6, 0],
              }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: 'ease-out' }}
            />
          ))}
        </motion.div>
      )}

      {phase === 'arrived' && (
        <motion.div
          className="collect-message fixed z-[100] pointer-events-none"
          style={{ top: '15%', left: '50%', transform: 'translateX(-50%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
        >
          <span className="text-sm text-white/80 bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm">
            已安放 ✨
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 25: Create TransitionOverlay Component

**Files:**
- Create: `src/components/emotion/TransitionOverlay.tsx`

- [ ] **Step 1: Create transition overlay component**

```tsx
// src/components/emotion/TransitionOverlay.tsx
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isVisible: boolean;
}

export function TransitionOverlay({ isVisible }: Props) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="transition-overlay fixed inset-0 z-[90] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            background: 'linear-gradient(180deg, #f5f0ff 0%, #e8f4fd 50%, #fff5f9 100%)',
          }}
        />
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 26: Integrate CollectAnimation into ResultPage

**Files:**
- Modify: `src/pages/ResultPage.tsx`

- [ ] **Step 1: Add collect animation to ResultPage**

Import and integrate the `CollectAnimation` component into ResultPage:

```tsx
import { CollectAnimation } from '../components/result/CollectAnimation';

// Inside the ResultPage component, add state:
const [isCollecting, setIsCollecting] = useState(false);
const [collectRect, setCollectRect] = useState<DOMRect | null>(null);

// Modify the SaveExhibitButton handler:
// Before calling the save function, get the button rect:
const handleCollect = (e: React.MouseEvent) => {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  setCollectRect(rect);
  setIsCollecting(true);
  // ... then proceed with the existing save logic
};

// Add the animation component to the render:
<CollectAnimation
  isActive={isCollecting}
  onComplete={() => { setIsCollecting(false); setCollectRect(null); }}
  startRect={collectRect}
/>
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 27: Integrate TransitionOverlay into HomePage

**Files:**
- Modify: `src/pages/HomePage.tsx`

- [ ] **Step 1: Add transition overlay to HomePage**

Import and add the `TransitionOverlay`:

```tsx
import { TransitionOverlay } from '../components/emotion/TransitionOverlay';

// Add state near other useState declarations:
const [isTransitioning, setIsTransitioning] = useState(false);

// In handleSubmit, trigger the transition before navigation:
const handleSubmit = async () => {
  // ... existing submit logic ...
  setIsTransitioning(true);
  setTimeout(() => setIsTransitioning(false), 800);
  // ... existing navigation logic ...
};

// In the JSX, add at the root level:
<TransitionOverlay isVisible={isTransitioning} />
```

- [ ] **Step 2: Verify compilation**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 28: Commit Phase 3

- [ ] **Step 1: Commit**

```bash
cd d:\hacherthon\emotion-museum
git add src/components/motion/presets.ts src/index.css src/components/result/CollectAnimation.tsx src/components/emotion/TransitionOverlay.tsx src/pages/ResultPage.tsx src/pages/HomePage.tsx
git commit -m "feat(ui): add motion polish, collect animation, and transition overlay"
```

---

## Phase 4: Responsive & Accessibility

### Task 29: Mobile Adaptations

**Files:**
- Modify: `src/components/museum/ConstellationViewport.tsx`
- Modify: `src/components/museum/ConstellationPreview.tsx`

- [ ] **Step 1: Update viewport default zoom for mobile**

In ConstellationGallery.tsx, add a hook to detect mobile and set initial zoom:

```tsx
// In ConstellationGallery.tsx, modify initial zoom state:
const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
const [zoom, setZoom] = useState(isMobile ? 0.6 : 1);
```

- [ ] **Step 2: Update preview positioning for mobile**

In ConstellationPreview.tsx, add mobile-friendly positioning:

```tsx
// In the style prop of ConstellationPreview, modify:
style={{
  left: node.x + (isMobile ? 0 : 40),
  top: node.y - 60,
  maxWidth: isMobile ? '160px' : '200px',
}}
```

- [ ] **Step 3: Verify**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: No TypeScript errors

---

### Task 30: Verify Full Build

- [ ] **Step 1: Full build check**

Run: `cd d:\hacherthon\emotion-museum && npx vite build`
Expected: Build succeeds with no errors, CSS output ~85-90KB

- [ ] **Step 2: Type check**

Run: `cd d:\hacherthon\emotion-museum && npx tsc --noEmit`
Expected: Zero TypeScript errors

---

### Task 31: Final Commit

- [ ] **Step 1: Final commit**

```bash
cd d:\hacherthon\emotion-museum
git add -A
git commit -m "feat(ui): complete immersive constellation gallery with responsive support"
```

---

## Testing Strategy

Since the project does not have an established test framework, testing is manual:

1. **After Phase 1**: Open `http://127.0.0.1:5173/` — verify trimmed text, verify mood color variables are set in DevTools
2. **After Phase 2**: Navigate to `/museum` — verify constellation layout with sample exhibits, verify hover/click interactions, verify filter chips
3. **After Phase 3**: Submit an emotion → verify transition overlay → collect to museum → verify flying animation
4. **After Phase 4**: Resize browser to mobile width — verify zoom and touch interactions work
