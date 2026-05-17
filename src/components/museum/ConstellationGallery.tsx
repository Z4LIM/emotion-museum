import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useMuseumStore } from '../../stores/museum-store';
import { useMoodTheme } from './useMoodTheme';
import { useConstellationLayout } from './useConstellationLayout';
import { ConstellationViewport } from './ConstellationViewport';
import { ConstellationNodes } from './ConstellationNodes';
import { ConstellationBackground } from './ConstellationBackground';
import { ConstellationPreview } from './ConstellationPreview';
import { ConstellationDetail } from './ConstellationDetail';
import { MouseAura } from './MouseAura';
import { MeteorShower } from './MeteorShower';
import { EmptyState } from './EmptyState';
import { EMOTION_TAGS, EmotionTag } from '../../types';

const EMOJI_MAP: Record<EmotionTag, string> = {
  'overthinking': '💭',
  'anxiety': '😰',
  'read-guess': '📱',
  'fake-calm': '🎭',
  'midnight-emo': '🌙',
  'lonely': '🫂',
  'self-doubt': '🪞',
  'burnout': '🔋',
  'nostalgia': '📷',
  'suppressed': '🤫',
};

const EMOTION_ORBITS: Record<string, { angle: number; orbitRadius: number }> = {
  'overthinking': { angle: 270, orbitRadius: 220 },
  'anxiety':      { angle: 40,  orbitRadius: 260 },
  'read-guess':   { angle: 130, orbitRadius: 240 },
  'fake-calm':    { angle: 180, orbitRadius: 200 },
  'midnight-emo': { angle: 230, orbitRadius: 280 },
  'lonely':      { angle: 310, orbitRadius: 250 },
  'self-doubt':  { angle: 90,  orbitRadius: 230 },
  'burnout':     { angle: 200, orbitRadius: 270 },
  'nostalgia':   { angle: 350, orbitRadius: 210 },
  'suppressed':  { angle: 160, orbitRadius: 290 },
};

export function ConstellationGallery() {
  const exhibits = useMuseumStore(s => s.exhibits.filter(e => e.status === 'active'));
  const filterTag = useMuseumStore(s => s.filterTag);
  const setFilterTag = useMuseumStore(s => s.setFilterTag);
  const canvasRef = useRef<HTMLDivElement>(null);

  useMoodTheme(exhibits);
  const { nodes, connections, bounds } = useConstellationLayout(exhibits);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(isMobile ? 0.6 : 1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGuide, setShowGuide] = useState(true);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowGuide(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const visibleNodes = useMemo(() => {
    if (!filterTag) return nodes;
    return nodes.map(n => ({
      ...n,
      opacity: n.emotionTag === filterTag ? 1 : 0.12,
    }));
  }, [nodes, filterTag]);

  const hoveredNode = visibleNodes.find(n => n.id === hoveredId);
  const selectedNode = visibleNodes.find(n => n.id === selectedId);
  const exhibitsMap = useMemo(() => new Map(exhibits.map(e => [e.id, e])), [exhibits]);

  const getScreenCoords = useCallback((node: { x: number; y: number }) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { screenX: 0, screenY: 0 };
    const screenX = (node.x * zoom) + pan.x + rect.width / 2;
    const screenY = (node.y * zoom) + pan.y + rect.height / 2;
    return { screenX, screenY };
  }, [zoom, pan]);

  if (exhibits.length === 0) {
    return <EmptyState />;
  }

  const activeCount = filterTag ? visibleNodes.filter(n => n.opacity > 0.5).length : exhibits.length;

  return (
    <div
      ref={canvasRef}
      className="constellation-canvas relative w-full h-[calc(100vh-8rem)] overflow-hidden rounded-[32px]"
      onMouseMove={handleMouseMove}
    >
      <ConstellationBackground nodes={visibleNodes} />
      <MeteorShower />

      <ConstellationViewport
        zoom={zoom}
        pan={pan}
        onZoomChange={setZoom}
        onPanChange={setPan}
        bounds={bounds}
      >
        <ConstellationNodes
          nodes={visibleNodes}
          connections={connections}
          hoveredId={hoveredId}
          selectedId={selectedId}
          onHover={setHoveredId}
          onSelect={setSelectedId}
        />
      </ConstellationViewport>

      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setFilterTag(null)}
          className={`museum-filter-chip px-4 py-1.5 rounded-full text-sm transition-all ${
            !filterTag ? 'bg-white/30 text-gray-800 shadow-sm' : 'bg-white/10 text-gray-500 hover:text-gray-700'
          }`}
        >
          全部
        </button>
        {Object.keys(EMOTION_TAGS).map(tag => (
          <button
            key={tag}
            onClick={() => setFilterTag(filterTag === (tag as EmotionTag) ? null : (tag as EmotionTag))}
            className={`museum-filter-chip px-4 py-1.5 rounded-full text-sm transition-all ${
              filterTag === (tag as EmotionTag) ? 'bg-white/30 text-gray-800 shadow-sm' : 'bg-white/10 text-gray-500 hover:text-gray-700'
            }`}
          >
            {EMOJI_MAP[tag as EmotionTag]} {EMOTION_TAGS[tag as EmotionTag].label}
          </button>
        ))}
        <span className="museum-filter-chip px-3 py-1.5 rounded-full text-xs text-gray-400">
          {activeCount}/{exhibits.length} 颗星
        </span>
      </div>

      <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-2">
        <button onClick={() => setZoom(z => Math.min(3, z * 1.2))} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-gray-600 text-lg flex items-center justify-center hover:bg-white/30 transition-colors">+</button>
        <button onClick={() => setZoom(z => Math.max(0.3, z * 0.8))} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-gray-600 text-lg flex items-center justify-center hover:bg-white/30 transition-colors">−</button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-gray-600 text-xs flex items-center justify-center hover:bg-white/30 transition-colors">⊙</button>
      </div>

      <div className="absolute bottom-4 right-4 z-10">
        <div className="w-28 h-28 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center relative">
          {Object.entries(EMOTION_ORBITS).map(([tag, { angle }]) => {
            const rad = (angle - 90) * Math.PI / 180;
            const r = 42;
            const x = 50 + Math.cos(rad) * r;
            const y = 50 + Math.sin(rad) * r;
            return (
              <span
                key={tag}
                className="absolute text-sm"
                style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
              >
                {EMOJI_MAP[tag as EmotionTag]}
              </span>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {hoveredNode && hoveredId && !selectedId && exhibitsMap.get(hoveredId) && (
          <ConstellationPreview
            node={hoveredNode}
            exhibit={exhibitsMap.get(hoveredId)!}
            screenX={getScreenCoords(hoveredNode).screenX}
            screenY={getScreenCoords(hoveredNode).screenY}
          />
        )}
        {selectedId && selectedNode && exhibitsMap.get(selectedId) && (
          <ConstellationDetail
            node={selectedNode}
            exhibit={exhibitsMap.get(selectedId)!}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>

      <MouseAura x={mousePos.x} y={mousePos.y} />

      {showGuide && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10 text-sm text-gray-500 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
          拖拽漫步 · 滚轮缩放 · 点击探索
        </div>
      )}
    </div>
  );
}
