import type { StarMapNode, EmotionTag } from '../../types';
import { starMapNodes } from '../../content/star-map/nodes';

export function buildStarMap(tag: EmotionTag, count: number = 8): StarMapNode[] {
  const baseNodes = starMapNodes[tag] || starMapNodes.default;
  const selectedNodes = baseNodes.slice(0, Math.min(count, baseNodes.length));
  
  return selectedNodes.map((node, index) => {
    const angle = (index / selectedNodes.length) * 2 * Math.PI;
    const radius = 120 + Math.random() * 80;
    const x = 200 + Math.cos(angle) * radius;
    const y = 200 + Math.sin(angle) * radius;
    
    const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg'];
    const size = sizes[Math.floor(Math.random() * sizes.length)];
    
    return {
      ...node,
      id: `node-${tag}-${index}`,
      x,
      y,
      size,
      opacity: 0.6 + Math.random() * 0.4
    };
  });
}
