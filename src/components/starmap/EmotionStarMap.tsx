import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { StarNode } from './StarNode.tsx';
import { StarConnection } from './StarConnection.tsx';
import { StarTooltip } from './StarTooltip.tsx';
import type { StarMapNode } from '../../types';

interface EmotionStarMapProps {
  nodes: StarMapNode[];
  intensity?: 'soft' | 'dramatic';
}

interface SceneNode extends StarMapNode {
  depthLayer: 1 | 2 | 3;
  driftOffsetX: number;
  driftOffsetY: number;
  driftDuration: number;
  labelOffsetX: number;
  labelOffsetY: number;
  labelWidth: number;
  labelHeight: number;
  labelAnchorX: 'left' | 'center' | 'right';
  labelAnchorY: 'above' | 'center' | 'below';
  showPersistentLabel: boolean;
}

interface SceneConnection {
  id: string;
  from: SceneNode;
  to: SceneNode;
  path: string;
}

const labelOffsets = [
  { x: -56, y: -30 },
  { x: 22, y: -42 },
  { x: -48, y: 24 },
  { x: 18, y: 26 },
  { x: -64, y: -10 },
  { x: 26, y: 8 },
] as const;

const sceneSize = 400;
const scenePadding = 18;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function estimateLabelWidth(text: string, isCompactLayout: boolean) {
  const perCharacterWidth = isCompactLayout ? 12 : 14;
  const baseWidth = text.length * perCharacterWidth + (isCompactLayout ? 26 : 30);
  return clamp(baseWidth, isCompactLayout ? 72 : 88, isCompactLayout ? 136 : 176);
}

function estimateLabelHeight(text: string, width: number, isCompactLayout: boolean) {
  const perCharacterWidth = isCompactLayout ? 12 : 14;
  const lines = Math.max(1, Math.ceil((text.length * perCharacterWidth) / Math.max(width - 24, 1)));
  return clamp(lines * (isCompactLayout ? 14 : 16) + (isCompactLayout ? 14 : 16), 30, isCompactLayout ? 56 : 64);
}

function clampLabelAnchorX(anchorX: number, width: number, anchor: SceneNode['labelAnchorX']) {
  if (anchor === 'left') {
    return clamp(anchorX, scenePadding + width, sceneSize - scenePadding);
  }

  if (anchor === 'right') {
    return clamp(anchorX, scenePadding, sceneSize - scenePadding - width);
  }

  return clamp(anchorX, scenePadding + width / 2, sceneSize - scenePadding - width / 2);
}

function clampLabelAnchorY(anchorY: number, height: number, anchor: SceneNode['labelAnchorY']) {
  if (anchor === 'above') {
    return clamp(anchorY, scenePadding + height, sceneSize - scenePadding);
  }

  if (anchor === 'below') {
    return clamp(anchorY, scenePadding, sceneSize - scenePadding - height);
  }

  return clamp(anchorY, scenePadding + height / 2, sceneSize - scenePadding - height / 2);
}

function buildConnectionPath(from: StarMapNode, to: StarMapNode, bendSeed: number) {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const deltaX = to.x - from.x;
  const deltaY = to.y - from.y;
  const distance = Math.hypot(deltaX, deltaY) || 1;
  const normalX = -deltaY / distance;
  const normalY = deltaX / distance;
  const bend = Math.min(36, 12 + (bendSeed % 3) * 10);
  const direction = bendSeed % 2 === 0 ? 1 : -1;
  const controlX = midX + normalX * bend * direction;
  const controlY = midY + normalY * bend * direction;

  return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
}

export function EmotionStarMap({ nodes, intensity = 'dramatic' }: EmotionStarMapProps) {
  const [hoveredNode, setHoveredNode] = useState<StarMapNode | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [isCompactLayout, setIsCompactLayout] = useState(false);
  const isDramatic = intensity === 'dramatic';
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(max-width: 767px), (hover: none), (pointer: coarse)');
    const updateLayoutMode = () => setIsCompactLayout(mediaQuery.matches);

    updateLayoutMode();
    mediaQuery.addEventListener('change', updateLayoutMode);

    return () => mediaQuery.removeEventListener('change', updateLayoutMode);
  }, []);

  const sceneNodes = useMemo<SceneNode[]>(
    () =>
      nodes.map((node, index) => {
        const fallbackOffset = labelOffsets[index % labelOffsets.length];
        const labelWidth = estimateLabelWidth(node.text, isCompactLayout);
        const labelHeight = estimateLabelHeight(node.text, labelWidth, isCompactLayout);
        const prefersRight = node.x <= 186 || (node.x < 252 && index % 2 === 0);
        const prefersBelow = node.y <= 160 || (node.y < 248 && index % 3 !== 0);
        const labelAnchorX: SceneNode['labelAnchorX'] = prefersRight ? 'right' : 'left';
        const labelAnchorY: SceneNode['labelAnchorY'] = prefersBelow ? 'below' : 'above';
        const offsetDistanceX = isCompactLayout ? 12 : Math.max(18, Math.round(labelWidth * 0.16));
        const offsetDistanceY = isCompactLayout ? 10 : 12;
        const baseAnchorX = node.x + (labelAnchorX === 'right' ? offsetDistanceX : -offsetDistanceX);
        const baseAnchorY = node.y + (labelAnchorY === 'below' ? offsetDistanceY : -offsetDistanceY);
        const preferredAnchorX = clampLabelAnchorX(
          baseAnchorX + (isCompactLayout ? 0 : fallbackOffset.x * 0.18),
          labelWidth,
          labelAnchorX
        );
        const preferredAnchorY = clampLabelAnchorY(
          baseAnchorY + (isCompactLayout ? 0 : fallbackOffset.y * 0.14),
          labelHeight,
          labelAnchorY
        );

        return {
          ...node,
          depthLayer: node.depthLayer ?? ((index % 3) + 1 as 1 | 2 | 3),
          driftOffsetX: node.driftOffsetX ?? ((index % 2 === 0 ? 1 : -1) * (8 + (index % 3) * 3)),
          driftOffsetY: node.driftOffsetY ?? (-10 + (index % 5) * 4),
          driftDuration: node.driftDuration ?? (7.4 + (index % 4) * 1.2),
          labelOffsetX: node.labelOffsetX ?? preferredAnchorX - node.x,
          labelOffsetY: node.labelOffsetY ?? preferredAnchorY - node.y,
          labelWidth,
          labelHeight,
          labelAnchorX,
          labelAnchorY,
          showPersistentLabel: !isCompactLayout || node.size === 'lg' || index % 2 === 0,
        };
      }),
    [isCompactLayout, nodes]
  );

  useEffect(() => {
    if (focusedNodeId && !sceneNodes.some((node) => node.id === focusedNodeId)) {
      setFocusedNodeId(null);
    }
  }, [focusedNodeId, sceneNodes]);

  useEffect(() => {
    if (!isCompactLayout) {
      setFocusedNodeId(null);
    }
  }, [isCompactLayout]);

  const connections = useMemo<SceneConnection[]>(() => {
    if (sceneNodes.length < 2) {
      return [];
    }

    const linkPairs = new Map<string, [SceneNode, SceneNode]>();
    sceneNodes.forEach((node, index) => {
      const next = sceneNodes[(index + 1) % sceneNodes.length];
      const skip = sceneNodes[(index + 2) % sceneNodes.length];
      const pairs: Array<[SceneNode, SceneNode]> = [[node, next]];

      if (index % 2 === 0 && sceneNodes.length > 3) {
        pairs.push([node, skip]);
      }

      pairs.forEach(([from, to]) => {
        const id = [from.id, to.id].sort().join('::');
        if (!linkPairs.has(id)) {
          linkPairs.set(id, [from, to]);
        }
      });
    });

    return Array.from(linkPairs.entries()).map(([id, [from, to]], index) => ({
      id,
      from,
      to,
      path: buildConnectionPath(from, to, index),
    }));
  }, [sceneNodes]);

  const focusedNode = focusedNodeId
    ? sceneNodes.find((node) => node.id === focusedNodeId) ?? null
    : null;
  const activeNode = hoveredNode ?? focusedNode;

  const setTooltipPositionFromElement = (element: HTMLDivElement) => {
    const rect = element.getBoundingClientRect();
    setTooltipPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    });
  };

  const handleNodeHover = (node: StarMapNode, element: HTMLDivElement) => {
    if (isCompactLayout) {
      return;
    }

    setTooltipPositionFromElement(element);
    setHoveredNode(node);
  };

  const handleNodePress = (node: StarMapNode, element: HTMLDivElement) => {
    setTooltipPositionFromElement(element);

    if (isCompactLayout) {
      setFocusedNodeId((currentNodeId) => (currentNodeId === node.id ? null : node.id));
      return;
    }

    setHoveredNode(node);
  };

  return (
    <div
      className={`star-scene galaxy-stage relative mx-auto aspect-square w-full max-w-[680px] overflow-hidden p-4 md:p-8 ${isDramatic ? 'star-scene-dramatic' : ''}`}
      onClick={() => {
        if (isCompactLayout) {
          setFocusedNodeId(null);
        }
      }}
    >
      <div className="galaxy-surface" />
      <div className="galaxy-ribbon galaxy-ribbon-primary" />
      <div className="galaxy-ribbon galaxy-ribbon-secondary" />
      {isDramatic && (
        <>
          <div className="starmap-nebula left-[4%] top-[8%] h-40 w-40 md:h-52 md:w-52" />
          <div className="starmap-nebula bottom-[8%] right-[4%] h-44 w-44 md:h-60 md:w-60" style={{ animationDelay: '1.3s' }} />
          <div className="starmap-nebula left-[28%] top-[48%] h-36 w-36 opacity-70 md:h-48 md:w-48" style={{ animationDelay: '2s' }} />
          <div className="starmap-halo left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 md:h-72 md:w-72" />
          <div className="starmap-halo left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 opacity-60 md:h-[26rem] md:w-[26rem]" style={{ animationDelay: '1.1s' }} />
          <span className="starmap-ray" style={{ transform: 'translate(0, -50%) rotate(18deg)' }} />
          <span className="starmap-ray" style={{ transform: 'translate(0, -50%) rotate(132deg)', animationDelay: '1.4s' }} />
          <span className="starmap-ray" style={{ transform: 'translate(0, -50%) rotate(246deg)', animationDelay: '2.2s' }} />
        </>
      )}
      <div className={`star-core left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${isDramatic ? 'h-36 w-36 md:h-44 md:w-44' : 'h-24 w-24 md:h-32 md:w-32'}`} />
      <div className="galaxy-core-glow" />
      <div className="star-particle-field galaxy-particle-field">
        {Array.from({ length: isDramatic ? 18 : 12 }).map((_, index) => (
          <span
            key={`particle-${index}`}
            className="star-particle"
            style={{
              left: `${6 + ((index * 11) % 86)}%`,
              top: `${10 + ((index * 13) % 76)}%`,
              animationDelay: `${index * 0.45}s`,
              animationDuration: `${14 + (index % 5) * 2}s`,
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0">
        {Array.from({ length: isDramatic ? 28 : 16 }).map((_, index) => (
          <span
            key={`dust-${index}`}
            className="galaxy-dust"
            style={{
              left: `${8 + ((index * 9) % 82)}%`,
              top: `${7 + ((index * 17) % 84)}%`,
              animationDelay: `${index * 0.24}s`,
              opacity: isDramatic ? 0.88 : 0.68,
            }}
          />
        ))}
      </div>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="galaxy-stream" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="45%" stopColor="rgba(203,182,255,0.58)" />
            <stop offset="100%" stopColor="rgba(143,220,255,0.12)" />
          </linearGradient>
          <linearGradient id="galaxy-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        {connections.map((connection, index) => (
          <StarConnection
            key={connection.id}
            path={connection.path}
            isHighlighted={
              activeNode?.id === connection.from.id || activeNode?.id === connection.to.id
            }
            prefersReducedMotion={prefersReducedMotion}
            delay={index * 0.08}
          />
        ))}
      </svg>

      {sceneNodes.map((node, index) => (
        <motion.div
          key={`${node.id}-fragment`}
          className={`emotion-fragment-shell ${!node.showPersistentLabel ? 'emotion-fragment-shell-compact-hidden' : ''}`}
          style={{
            left: `${(node.x / 400) * 100}%`,
            top: `${(node.y / 400) * 100}%`,
          }}
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={
            prefersReducedMotion
              ? {
                  opacity: activeNode?.id === node.id ? 1 : node.showPersistentLabel ? 0.78 : 0,
                  x: node.labelOffsetX,
                  y: node.labelOffsetY,
                  filter: 'blur(0px)',
                }
              : {
                  opacity:
                    activeNode?.id === node.id
                      ? [0.82, 1, 0.9]
                      : node.showPersistentLabel
                        ? [0.42, 0.76, 0.56]
                        : [0, 0, 0],
                  x: [node.labelOffsetX, node.labelOffsetX + 6, node.labelOffsetX],
                  y: [node.labelOffsetY, node.labelOffsetY - 5, node.labelOffsetY],
                  filter: 'blur(0px)',
                }
          }
          transition={{
            duration: prefersReducedMotion ? 0.35 : node.driftDuration + 1.6,
            repeat: prefersReducedMotion ? 0 : Infinity,
            ease: 'easeInOut',
            delay: index * 0.08,
          }}
        >
          <span
            className={`emotion-fragment emotion-fragment-anchor-${node.labelAnchorX} emotion-fragment-anchor-${node.labelAnchorY} depth-${node.depthLayer} ${activeNode?.id === node.id ? 'is-highlighted' : ''}`}
            style={{ maxWidth: `${node.labelWidth}px` }}
          >
            {node.text}
          </span>
        </motion.div>
      ))}

      {sceneNodes.map((node, index) => (
        <motion.div
          key={node.id}
          className="absolute"
          style={{
            left: `${(node.x / 400) * 100}%`,
            top: `${(node.y / 400) * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
          animate={
            prefersReducedMotion
              ? {
                  x: 0,
                  y: 0,
                  opacity: hoveredNode?.id === node.id ? 1 : node.opacity,
                }
              : {
                  x: [0, node.driftOffsetX, 0],
                  y: [0, node.driftOffsetY, 0],
                  opacity: [node.opacity * 0.8, node.opacity, node.opacity * 0.88],
                  scale: hoveredNode?.id === node.id ? [1, 1.05, 1] : [1, 1.02, 1],
                }
          }
          transition={{
            duration: prefersReducedMotion ? 0.35 : node.driftDuration,
            repeat: prefersReducedMotion ? 0 : Infinity,
            ease: 'easeInOut',
            delay: index * 0.2,
          }}
        >
          <StarNode
            node={node}
            onHover={(element) => handleNodeHover(node, element)}
            onLeave={() => setHoveredNode(null)}
            onPress={(element) => handleNodePress(node, element)}
            canHover={!isCompactLayout}
            isHighlighted={activeNode?.id === node.id}
          />
        </motion.div>
      ))}

      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-end sm:justify-between md:inset-x-6 md:bottom-6">
        <div className="galaxy-caption max-w-[220px]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-primary-100/55">Mood Drift</p>
          <p className="mt-2 text-sm leading-6 text-primary-50/76">
            每一个情绪节点都在缓慢漂流，像被看见以后，终于开始彼此靠近。
          </p>
        </div>
        <div className="galaxy-caption text-left sm:max-w-[240px] sm:text-right">
          <p className="text-[11px] uppercase tracking-[0.28em] text-primary-100/50">
            {isCompactLayout ? 'Tap To Focus' : 'Hover To Focus'}
          </p>
          <p className="mt-2 text-sm leading-6 text-primary-50/72">
            {isCompactLayout
              ? '轻触任一点，锁定它的文本与牵引线；再次轻触空白处即可取消。'
              : '悬停任一点，查看它牵引出的情绪流向。'}
          </p>
        </div>
      </div>

      {activeNode && (
        <StarTooltip
          node={activeNode}
          position={isCompactLayout ? undefined : tooltipPosition}
          variant={isCompactLayout ? 'docked' : 'floating'}
        />
      )}
    </div>
  );
}
