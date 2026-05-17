import { useMemo } from 'react';

interface Props {
  nodes: Array<{ x: number; y: number }>;
}

const STAR_COLOR_TEMPS = [
  'rgba(255, 250, 240, 0.8)',
  'rgba(255, 250, 240, 0.8)',
  'rgba(240, 245, 255, 0.85)',
  'rgba(240, 245, 255, 0.85)',
  'rgba(240, 245, 255, 0.85)',
  'hsla(var(--mood-hue), 30%, 85%, 0.7)',
  'hsla(var(--mood-hue), 30%, 85%, 0.7)',
  'hsla(calc(var(--mood-hue) + 40), 35%, 80%, 0.7)',
];

const NEBULA_CLOUDS = [
  { x: '50%', y: '45%', size: 600, hueOffset: 0, opacity: 0.12, duration: 20 },
  { x: '30%', y: '15%', size: 450, hueOffset: 30, opacity: 0.10, duration: 24 },
  { x: '70%', y: '75%', size: 500, hueOffset: -25, opacity: 0.09, duration: 22 },
  { x: '85%', y: '35%', size: 380, hueOffset: 50, opacity: 0.08, duration: 18 },
  { x: '12%', y: '55%', size: 420, hueOffset: -40, opacity: 0.11, duration: 26 },
  { x: '60%', y: '25%', size: 350, hueOffset: 60, opacity: 0.07, duration: 28 },
  { x: '40%', y: '65%', size: 300, hueOffset: -15, opacity: 0.06, duration: 30 },
];

const GALAXY_BANDS = [
  { rotation: -18, width: '120%', height: '22%', opacity: 0.12, duration: 18 },
  { rotation: 12, width: '100%', height: '16%', opacity: 0.08, duration: 22 },
  { rotation: -6, width: '90%', height: '28%', opacity: 0.06, duration: 26 },
];

function getStarAnimation(index: number): { name: string; duration: number; delay: number } {
  const delay = Math.random() * 10;
  const rand = (index * 0.6180339887498949) % 1;
  if (rand < 0.6) {
    return { name: 'twinkle-soft', duration: 8 + Math.random() * 12, delay };
  }
  if (rand < 0.85) {
    return { name: 'star-pulse', duration: 2 + Math.random() * 3, delay: Math.random() * 5 };
  }
  return { name: 'star-fade', duration: 12 + Math.random() * 18, delay: Math.random() * 8 };
}

export function ConstellationBackground({ nodes: _nodes }: Props) {
  const dimStars = useMemo(() => {
    return Array.from({ length: 150 }, (_, i) => ({
      id: `dim-${i}`,
      x: (Math.random() - 0.5) * 2200,
      y: (Math.random() - 0.5) * 2200,
      size: 0.5 + Math.random() * 0.5,
      opacity: 0.03 + Math.random() * 0.09,
    }));
  }, []);

  const mainStars = useMemo(() => {
    return Array.from({ length: 200 }, (_, i) => ({
      id: `main-${i}`,
      x: (Math.random() - 0.5) * 2200,
      y: (Math.random() - 0.5) * 2200,
      size: 1 + Math.random() * 1.5,
      color: STAR_COLOR_TEMPS[i % STAR_COLOR_TEMPS.length],
      anim: getStarAnimation(i),
    }));
  }, []);

  const brightStars = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: `bright-${i}`,
      x: (Math.random() - 0.5) * 2000,
      y: (Math.random() - 0.5) * 2000,
      size: 2 + Math.random() * 2,
      delay: Math.random() * 6,
    }));
  }, []);

  const moodParticles = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      id: `mood-${i}`,
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1600,
      size: 3 + Math.random() * 3,
      delay: Math.random() * 5,
      duration: 12 + Math.random() * 8,
      depth: (i < 20 ? 1 : i < 32 ? 2 : 3) as 1 | 2 | 3,
      hueOffset: (Math.random() - 0.5) * 40,
    }));
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {GALAXY_BANDS.map((band, i) => (
        <div
          key={`band-${i}`}
          className="absolute galaxy-band"
          style={{
            left: '50%',
            top: '50%',
            width: band.width,
            height: band.height,
            transform: `translate(-50%, -50%) rotate(${band.rotation}deg)`,
            background: `linear-gradient(90deg,
              transparent 0%,
              hsla(var(--mood-hue), 40%, 70%, ${band.opacity}) 25%,
              hsla(calc(var(--mood-hue) + 30), 50%, 80%, ${band.opacity + 0.04}) 50%,
              hsla(calc(var(--mood-hue) - 20), 35%, 65%, ${band.opacity}) 75%,
              transparent 100%)`,
            filter: 'blur(24px)',
            animation: `galaxy-band-drift ${band.duration}s ease-in-out ${i * 2}s infinite`,
          }}
        />
      ))}

      {NEBULA_CLOUDS.map((cloud, i) => (
        <div
          key={`nebula-${i}`}
          className="absolute nebula-cloud"
          style={{
            left: cloud.x,
            top: cloud.y,
            width: cloud.size,
            height: cloud.size,
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(circle,
              hsla(calc(var(--mood-hue) + ${cloud.hueOffset}), 45%, 75%, ${cloud.opacity}) 0%,
              hsla(calc(var(--mood-hue) + ${cloud.hueOffset}), 40%, 65%, ${cloud.opacity * 0.6}) 40%,
              transparent 70%)`,
            filter: 'blur(28px)',
            animation: `nebula-shift ${cloud.duration}s ease-in-out ${i * 3}s infinite`,
          }}
        />
      ))}

      {dimStars.map(star => (
        <div
          key={star.id}
          className="absolute rounded-full"
          style={{
            left: `calc(50% + ${star.x}px)`,
            top: `calc(50% + ${star.y}px)`,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            background: 'rgba(200, 210, 230, 0.6)',
          }}
        />
      ))}

      {mainStars.map(star => (
        <div
          key={star.id}
          className="absolute rounded-full"
          style={{
            left: `calc(50% + ${star.x}px)`,
            top: `calc(50% + ${star.y}px)`,
            width: star.size,
            height: star.size,
            background: star.color,
            animation: `${star.anim.name} ${star.anim.duration}s ease-in-out ${star.anim.delay}s infinite`,
          }}
        />
      ))}

      {brightStars.map(star => (
        <div
          key={star.id}
          className="bright-star"
          style={{
            left: `calc(50% + ${star.x}px)`,
            top: `calc(50% + ${star.y}px)`,
            width: star.size,
            height: star.size,
            animation: `breathe-glow ${4 + star.delay}s ease-in-out ${star.delay}s infinite`,
          }}
        >
          <div className="bright-star-aura" />
        </div>
      ))}

      {moodParticles.map(p => (
        <div
          key={p.id}
          className="mood-particle"
          style={{
            left: `calc(50% + ${p.x}px)`,
            top: `calc(50% + ${p.y}px)`,
            width: p.size,
            height: p.size,
            background: `hsla(calc(var(--mood-hue) + ${p.hueOffset}), ${40 + p.depth * 10}%, ${70 + (p.depth - 2) * 10}%, ${0.15 + p.depth * 0.08})`,
            animation: `mood-particle-drift ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
