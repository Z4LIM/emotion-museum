import { useRef, useCallback, useState, useEffect } from 'react';

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface Props {
  zoom: number;
  pan: { x: number; y: number };
  onZoomChange: (zoom: number) => void;
  onPanChange: (pan: { x: number; y: number }) => void;
  bounds: Bounds;
  children: React.ReactNode;
}

export function ConstellationViewport({ zoom, pan, onZoomChange, onPanChange, bounds: _bounds, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const touchStateRef = useRef<{
    startDist: number;
    zoomAtStart: number;
    panAtStart: { x: number; y: number };
    lastCenter: { x: number; y: number };
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.92 : 1.08;
      onZoomChange(Math.max(0.3, Math.min(3, zoom * delta)));
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, [zoom, onZoomChange]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    lastPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    onPanChange({ x: pan.x + dx, y: pan.y + dy });
  }, [isDragging, pan, onPanChange]);

  const handleMouseUp = useCallback(() => { setIsDragging(false); }, []);

  const getTouchDist = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getTouchCenter = (touches: React.TouchList) => ({
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2,
  });

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = getTouchDist(e.touches);
      const center = getTouchCenter(e.touches);
      touchStateRef.current = {
        startDist: dist,
        zoomAtStart: zoom,
        panAtStart: { ...pan },
        lastCenter: center,
      };
    } else if (e.touches.length === 1) {
      touchStateRef.current = null;
      lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, [zoom, pan]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (e.touches.length === 2 && touchStateRef.current) {
      const currentDist = getTouchDist(e.touches);
      const center = getTouchCenter(e.touches);
      const scale = currentDist / touchStateRef.current.startDist;
      const newZoom = Math.max(0.3, Math.min(3, touchStateRef.current.zoomAtStart * scale));

      const dx = center.x - touchStateRef.current.lastCenter.x;
      const dy = center.y - touchStateRef.current.lastCenter.y;

      onZoomChange(newZoom);
      onPanChange({
        x: touchStateRef.current.panAtStart.x + dx,
        y: touchStateRef.current.panAtStart.y + dy,
      });
      touchStateRef.current.lastCenter = center;
    } else if (e.touches.length === 1 && !touchStateRef.current) {
      const dx = e.touches[0].clientX - lastPos.current.x;
      const dy = e.touches[0].clientY - lastPos.current.y;
      lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      onPanChange({ x: pan.x + dx, y: pan.y + dy });
    }
  }, [pan, onPanChange, onZoomChange]);

  const handleTouchEnd = useCallback(() => {
    touchStateRef.current = null;
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      style={{ cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'none' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        style={{
          transform: `translate(calc(50% + ${pan.x}px), calc(50% + ${pan.y}px)) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: isDragging ? 'none' : 'transform 0.1s ease-out',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}
