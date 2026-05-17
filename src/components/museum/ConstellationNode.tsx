import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { EmotionTag } from '../../types';

const EMOTION_COLORS: Record<EmotionTag, string> = {
  'overthinking': '#a78bfa',
  'anxiety': '#fb923c',
  'read-guess': '#f472b6',
  'fake-calm': '#60a5fa',
  'midnight-emo': '#818cf8',
  'lonely': '#818cf8',
  'self-doubt': '#a78bfa',
  'burnout': '#fb923c',
  'nostalgia': '#fcd34d',
  'suppressed': '#6b7280',
};

interface Props {
  id: string;
  x: number;
  y: number;
  radius: number;
  emotionTag: EmotionTag;
  opacity: number;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

export function ConstellationNode({ id, x, y, radius, emotionTag, opacity, isHovered, isSelected, onHover, onSelect }: Props) {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const color = EMOTION_COLORS[emotionTag];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = (e.target as HTMLElement).parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - rect.left - rect.width / 2) * 0.03;
    const dy = (e.clientY - rect.top - rect.height / 2) * 0.03;
    setMouseOffset({ x: Math.max(-8, Math.min(8, dx)), y: Math.max(-8, Math.min(8, dy)) });
  }, []);

  return (
    <motion.div
      className="constellation-node absolute cursor-pointer"
      style={{
        left: x + mouseOffset.x,
        top: y + mouseOffset.y,
        transform: 'translate(-50%, -50%)',
        opacity,
      }}
      animate={{
        scale: isHovered ? 1.6 : isSelected ? 1.3 : 1,
        filter: isHovered ? 'brightness(1.2)' : 'brightness(1)',
      }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onSelect(isSelected ? null : id)}
      onMouseMove={handleMouseMove}
    >
      <div
        style={{
          width: radius * 3,
          height: radius * 3,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color}33 0%, transparent 70%)`,
          animation: 'exhibit-breathe 8s ease-in-out infinite',
        }}
      />
      <div
        style={{
          width: radius * 2,
          height: radius * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 35%, ${color}dd, ${color}88 60%, transparent 100%)`,
          boxShadow: `0 0 ${radius}px ${color}66, 0 0 ${radius * 2}px ${color}22`,
        }}
      />
    </motion.div>
  );
}
