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
    root.style.setProperty('--mood-accent', `hsl(${mood.hue}, 60%, 65%)`);

    root.style.setProperty('--sky-start', `hsl(${mood.hue}, ${mood.saturation * 60}%, 97%)`);
    root.style.setProperty('--sky-mid', `hsl(${(mood.hue + 30) % 360}, ${mood.saturation * 50}%, 96%)`);
    root.style.setProperty('--sky-end', `hsl(${(mood.hue + 60) % 360}, ${mood.saturation * 55}%, 96.5%)`);

  }, [exhibits]);
}
