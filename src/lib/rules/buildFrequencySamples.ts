import type { EmotionTag, FrequencySample } from '../../types';
import { emotionSamples } from '../../content/emotion-samples/samples';

export function buildFrequencySamples(tag: EmotionTag, count: number = 4): FrequencySample[] {
  const samples = emotionSamples[tag] || emotionSamples['default'];
  const shuffled = [...samples].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
