import type { EmotionResult, EmotionTag } from '../../types';
import { classifyEmotion } from './classifyEmotion';
import { buildAllModeResponses } from './buildMultiModeResponse';
import { buildResonance } from './buildResonance';
import { buildStarMap } from './buildStarMap';
import { buildFrequencySamples } from './buildFrequencySamples';

export function generateEmotionResult(
  content: string,
  manualTag?: EmotionTag
): EmotionResult {
  const tag = classifyEmotion(content, manualTag);
  const aiResponseByMode = buildAllModeResponses(tag, content);
  
  return {
    aiResponse: aiResponseByMode.empathy,
    aiResponseByMode,
    resonancePrompt: buildResonance(tag, content),
    starMapNodes: buildStarMap(tag),
    frequencySamples: buildFrequencySamples(tag)
  };
}
