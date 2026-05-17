import { motion } from 'framer-motion';
import type { StarMapNode } from '../../types';

interface StarNodeProps {
  node: StarMapNode;
  onHover: (element: HTMLDivElement) => void;
  onLeave: () => void;
  onPress: (element: HTMLDivElement) => void;
  canHover?: boolean;
  isHighlighted: boolean;
}

const sizeMap = {
  sm: 8,
  md: 12,
  lg: 16,
};

export function StarNode({
  node,
  onHover,
  onLeave,
  onPress,
  canHover = true,
  isHighlighted,
}: StarNodeProps) {
  const size = sizeMap[node.size];
  const depthLayer = node.depthLayer ?? 2;
  const shellSize = size * 2.4;
  const shellClass = `star-node-shell star-node-depth-${depthLayer}`;

  return (
    <motion.div
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label={`聚焦情绪节点：${node.text}`}
      aria-pressed={isHighlighted}
      onMouseEnter={(event) => {
        if (canHover) {
          onHover(event.currentTarget);
        }
      }}
      onMouseLeave={onLeave}
      onFocus={(event) => {
        if (canHover) {
          onHover(event.currentTarget);
        }
      }}
      onBlur={onLeave}
      onClick={(event) => {
        event.stopPropagation();
        onPress(event.currentTarget);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          onPress(event.currentTarget);
        }
      }}
      whileHover={canHover ? { scale: 1.14 } : undefined}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: node.opacity,
        scale: 1,
      }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className={`relative flex items-center justify-center rounded-full transition-all duration-500 ${shellClass} ${isHighlighted ? 'ring-2 ring-white/80 ring-offset-2 ring-offset-transparent' : ''}`}
        style={{
          width: shellSize,
          height: shellSize,
          boxShadow: isHighlighted
            ? '0 0 28px rgba(255, 233, 247, 0.72), 0 0 58px rgba(145,104,255,0.55), 0 0 110px rgba(143,220,255,0.24)'
            : '0 0 16px rgba(203,182,255,0.44), 0 0 34px rgba(145,104,255,0.24)',
        }}
      >
        <span className={`star-node-aura ${isHighlighted ? 'is-highlighted' : ''}`} />
        <span className={`star-node-bloom ${isHighlighted ? 'is-highlighted' : ''}`} />
        <span className={`star-node-core ${isHighlighted ? 'is-highlighted' : ''}`} />
        <span
          className="relative z-[1] rounded-full bg-white/95"
          style={{
            width: Math.max(4, size * 0.42),
            height: Math.max(4, size * 0.42),
            boxShadow: isHighlighted ? '0 0 20px rgba(255,255,255,0.95)' : '0 0 12px rgba(255,255,255,0.72)',
          }}
        />
      </div>
    </motion.div>
  );
}
