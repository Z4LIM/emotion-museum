import type { EmotionTag } from '../../types';
import { aiResponses } from '../../content/prompts/ai-response';

export function buildResponse(tag: EmotionTag, content: string): string {
  const responses = aiResponses[tag] || aiResponses.default;
  const index = Math.abs(hashCode(content)) % responses.length;
  return responses[index];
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
