import type { EmotionTag } from '../../types';
import { resonancePrompts } from '../../content/prompts/resonance-prompts.ts';

export function buildResonance(tag: EmotionTag, content: string): string {
  const prompts = resonancePrompts[tag] || resonancePrompts.default;
  const index = Math.abs(hashCode(content)) % prompts.length;
  let prompt = prompts[index];
  
  const count = Math.floor(Math.random() * 5000) + 10000;
  prompt = prompt.replace('{count}', count.toLocaleString());
  
  return prompt;
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}
