import { EmotionExhibit } from '../../types';

export interface MoodState {
  hue: number;
  saturation: number;
  lightness: number;
  warmth: number;
}

const EMOTION_HUE: Record<string, number> = {
  'overthinking': 260,
  'anxiety': 30,
  'read-guess': 330,
  'fake-calm': 210,
  'midnight-emo': 250,
  'lonely': 230,
  'self-doubt': 270,
  'burnout': 25,
  'nostalgia': 45,
  'suppressed': 215,
};

const WARM_HUES = [30, 330];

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
