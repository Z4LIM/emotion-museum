import { useEffect, useRef, useState } from 'react';
import type { EmotionInputMode, EmotionTag } from '../../types';

type Phase = 'idle' | 'listening' | 'feeling' | 'thinking' | 'empathizing';

export interface EmotionBubbleState {
  visible: boolean;
  phase: Phase;
  text: string;
  emoji: string;
}

const EMPATHIZING_MAP: Record<EmotionTag, { text: string; emoji: string }> = {
  overthinking: { text: '反复思考的人，往往最认真', emoji: '🤔' },
  anxiety: { text: '不安的时候，我在这里陪你', emoji: '🫶' },
  'read-guess': { text: '等待的心情，我懂', emoji: '💌' },
  'fake-calm': { text: '不必总是那么坚强', emoji: '🌿' },
  'midnight-emo': { text: '深夜的情绪总是特别真实', emoji: '🌙' },
  lonely: { text: '孤独的时候，我在这里陪你', emoji: '🫂' },
  'self-doubt': { text: '你比自己想的要好', emoji: '🪞' },
  burnout: { text: '累了就歇一歇，没关系的', emoji: '🔋' },
  nostalgia: { text: '回忆很美，现在也值得珍惜', emoji: '📷' },
  suppressed: { text: '没说出口的话，有人愿意听', emoji: '🤫' },
};

const INVISIBLE_STATE: EmotionBubbleState = {
  visible: false,
  phase: 'idle',
  text: '',
  emoji: '',
};

const IDLE_STATE: EmotionBubbleState = {
  visible: true,
  phase: 'idle',
  text: '准备好后，随时可以开始',
  emoji: '🫂',
};

export function useEmotionBubble(
  draft: string,
  selectedTag: EmotionTag | null,
  inputMode: EmotionInputMode
): EmotionBubbleState {
  const [state, setState] = useState<EmotionBubbleState>(INVISIBLE_STATE);
  const prevDraftLengthRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);
  const thinkingTimerRef = useRef<number | null>(null);
  const prevTagRef = useRef<EmotionTag | null>(null);

  useEffect(() => {
    if (inputMode === 'preview') {
      setState(INVISIBLE_STATE);
      return;
    }

    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (thinkingTimerRef.current !== null) {
      window.clearTimeout(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }

    if (selectedTag && selectedTag !== prevTagRef.current) {
      const empathizing = EMPATHIZING_MAP[selectedTag];
      setState({
        visible: true,
        phase: 'empathizing',
        text: empathizing.text,
        emoji: empathizing.emoji,
      });
      prevDraftLengthRef.current = draft.length;
      return;
    }

    const draftLength = draft.length;
    const isIncreasing = draftLength > prevDraftLengthRef.current;

    if (draftLength > 10 || selectedTag) {
      setState({
        visible: true,
        phase: 'feeling',
        text: '我感受到了...',
        emoji: '💭',
      });

      if (draftLength > 15) {
        if (thinkingTimerRef.current !== null) {
          window.clearTimeout(thinkingTimerRef.current);
        }
        thinkingTimerRef.current = window.setTimeout(() => {
          setState({
            visible: true,
            phase: 'thinking',
            text: '让我想想怎么回应你...',
            emoji: '✨',
          });
        }, 1500);
      }
    } else if (draftLength > 0 && isIncreasing) {
      setState({
        visible: true,
        phase: 'listening',
        text: '我在听...',
        emoji: '👂',
      });
    } else if (draftLength === 0 && !selectedTag) {
      idleTimerRef.current = window.setTimeout(() => {
        setState(IDLE_STATE);
      }, 2000);
    }

    prevDraftLengthRef.current = draftLength;
  }, [draft, selectedTag, inputMode]);

  useEffect(() => {
    prevTagRef.current = selectedTag;
  }, [selectedTag]);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      if (thinkingTimerRef.current !== null) {
        window.clearTimeout(thinkingTimerRef.current);
      }
    };
  }, []);

  return state;
}
