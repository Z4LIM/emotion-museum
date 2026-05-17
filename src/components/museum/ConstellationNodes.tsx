import { LayoutNode, LayoutConnection } from './useConstellationLayout';
import { ConstellationNode } from './ConstellationNode';
import { ConstellationConnections } from './ConstellationConnections';

interface Props {
  nodes: LayoutNode[];
  connections: LayoutConnection[];
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

export function ConstellationNodes({ nodes, connections, hoveredId, selectedId, onHover, onSelect }: Props) {
  return (
    <>
      <ConstellationConnections connections={connections} nodes={nodes} />
      {nodes.map(node => (
        <ConstellationNode
          key={node.id}
          id={node.id}
          x={node.x}
          y={node.y}
          radius={node.radius}
          emotionTag={node.emotionTag}
          opacity={node.opacity}
          isHovered={node.id === hoveredId}
          isSelected={node.id === selectedId}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
