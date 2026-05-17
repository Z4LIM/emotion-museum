import { LayoutConnection, LayoutNode } from './useConstellationLayout';

interface Props {
  connections: LayoutConnection[];
  nodes: LayoutNode[];
}

export function ConstellationConnections({ connections, nodes }: Props) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  return (
    <svg className="absolute inset-0 pointer-events-none" style={{ overflow: 'visible' }}>
      {connections.map((conn, i) => {
        const from = nodeMap.get(conn.from);
        const to = nodeMap.get(conn.to);
        if (!from || !to) return null;

        const mx = (from.x + to.x) / 2;
        const my = (from.y + to.y) / 2;
        const cx = mx + Math.sin(i * 1.7) * 30;
        const cy = my + Math.cos(i * 2.3) * 30;

        return (
          <path
            key={`${conn.from}-${conn.to}`}
            d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
            fill="none"
            stroke={`hsla(var(--mood-hue), 40%, 70%, ${conn.opacity})`}
            strokeWidth={conn.type === 'same-emotion' ? 1 : 0.5}
          />
        );
      })}
    </svg>
  );
}
