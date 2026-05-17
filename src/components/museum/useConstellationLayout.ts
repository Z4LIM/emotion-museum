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
  'overthinking': { angle: 270, orbitRadius: 220 },
  'anxiety':      { angle: 40,  orbitRadius: 260 },
  'read-guess':   { angle: 130, orbitRadius: 240 },
  'fake-calm':    { angle: 180, orbitRadius: 200 },
  'midnight-emo': { angle: 230, orbitRadius: 280 },
};

const EMOTION_ADJACENCY: Record<string, string[]> = {
  'overthinking': ['anxiety', 'fake-calm'],
  'anxiety': ['read-guess', 'overthinking'],
  'read-guess': ['anxiety'],
  'fake-calm': ['overthinking', 'midnight-emo'],
  'midnight-emo': ['overthinking', 'fake-calm'],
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
