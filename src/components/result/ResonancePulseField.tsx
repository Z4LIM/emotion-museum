import { useEffect, useRef, useCallback } from 'react';

interface PulseWave {
  id: number;
  x: number;
  y: number;
  hue: number;
  maxRadius: number;
  duration: number;
}

interface Props {
  intensity?: number;
  moodHue?: number;
  interactive?: boolean;
}

export function ResonancePulseField({
  intensity = 0.5,
  moodHue = 260,
  interactive = true,
}: Props) {
  const pulsesRef = useRef<PulseWave[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderRef = useRef(0);

  const forceRender = useCallback(() => {
    renderRef.current += 1;
    if (containerRef.current) {
      containerRef.current.dataset.render = String(renderRef.current);
    }
  }, []);

  useEffect(() => {
    const intervalMs = 4000 / Math.max(intensity, 0.1);
    const interval = setInterval(() => {
      const newPulse: PulseWave = {
        id: Date.now() + Math.random(),
        x: 30 + Math.random() * 40,
        y: 30 + Math.random() * 40,
        hue: moodHue + (Math.random() - 0.5) * 60,
        maxRadius: 80 + Math.random() * 100,
        duration: 4 + Math.random() * 2,
      };
      pulsesRef.current = [...pulsesRef.current.slice(-2), newPulse];
      forceRender();
      setTimeout(() => {
        pulsesRef.current = pulsesRef.current.filter(p => p.id !== newPulse.id);
        forceRender();
      }, newPulse.duration * 1000 + 200);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [intensity, moodHue, forceRender]);

  const handleClick = (e: React.MouseEvent) => {
    if (!interactive || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const pulse: PulseWave = {
      id: Date.now() + Math.random(),
      x, y,
      hue: moodHue,
      maxRadius: 200,
      duration: 2.5,
    };
    pulsesRef.current = [...pulsesRef.current.slice(-6), pulse];
    forceRender();
    setTimeout(() => {
      pulsesRef.current = pulsesRef.current.filter(p => p.id !== pulse.id);
      forceRender();
    }, 2700);
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden"
      style={{ pointerEvents: interactive ? 'auto' : 'none' }}
      onClick={handleClick}
    >
      {pulsesRef.current.map(pulse => (
        <div
          key={pulse.id}
          className="pulse-wave"
          style={{
            left: `${pulse.x}%`,
            top: `${pulse.y}%`,
            '--pulse-hue': pulse.hue,
            '--pulse-max-r': `${pulse.maxRadius}px`,
            animation: `pulse-expand ${pulse.duration}s ease-out forwards`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
