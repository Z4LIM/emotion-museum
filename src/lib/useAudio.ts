import { useRef, useState, useCallback, useEffect } from 'react';

const FADE_DURATION = 2000;
const DEFAULT_VOLUME = 0.15;
const QUIET_VOLUME = 0;

export type AudioMode = 'normal' | 'quiet';

export function useAudio(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [mode, setMode] = useState<AudioMode>('normal');
  const [volume, setVolume] = useState(0);
  const fadeRafRef = useRef<number>(0);

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;
    audio.preload = 'auto';
    audioRef.current = audio;

    return () => {
      cancelAnimationFrame(fadeRafRef.current);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [src]);

  const fadeTo = useCallback((target: number, duration: number = FADE_DURATION) => {
    cancelAnimationFrame(fadeRafRef.current);
    const audio = audioRef.current;
    if (!audio) return;

    const startVol = audio.volume;
    const delta = target - startVol;
    const startTime = performance.now();

    const step = (now: number) => {
      if (!audioRef.current) return;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const newVol = Math.max(0, Math.min(1, startVol + delta * eased));
      audioRef.current.volume = newVol;
      setVolume(newVol);

      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      }
    };

    fadeRafRef.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0;
    audio.play().then(() => {
      setIsPlaying(true);
      const target = isMuted || mode === 'quiet' ? QUIET_VOLUME : DEFAULT_VOLUME;
      fadeTo(target);
    }).catch(() => {
      setIsPlaying(false);
    });
  }, [fadeTo, isMuted, mode]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    fadeTo(0, 800);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }, 850);
  }, [fadeTo]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      fadeTo(QUIET_VOLUME, 600);
    } else {
      fadeTo(DEFAULT_VOLUME, FADE_DURATION);
    }
  }, [isMuted, fadeTo]);

  const toggleQuietMode = useCallback(() => {
    const nextMode: AudioMode = mode === 'quiet' ? 'normal' : 'quiet';
    setMode(nextMode);

    if (nextMode === 'quiet') {
      fadeTo(QUIET_VOLUME, 1200);
    } else if (!isMuted) {
      fadeTo(DEFAULT_VOLUME, FADE_DURATION);
    }
  }, [mode, isMuted, fadeTo]);

  useEffect(() => {
    const handleVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden && isPlaying) {
        audio.volume = 0;
      } else if (!document.hidden && isPlaying) {
        const target = isMuted || mode === 'quiet' ? QUIET_VOLUME : DEFAULT_VOLUME;
        fadeTo(target, 1000);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isPlaying, isMuted, mode, fadeTo]);

  return {
    isPlaying,
    isMuted,
    mode,
    volume,
    play,
    pause,
    togglePlay,
    toggleMute,
    toggleQuietMode,
  };
}