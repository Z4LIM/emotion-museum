interface Props {
  x: number;
  y: number;
}

export function MouseAura({ x, y }: Props) {
  return (
    <div
      className="fixed pointer-events-none z-40"
      style={{
        left: x - 120,
        top: y - 120,
        width: 240,
        height: 240,
        background: 'radial-gradient(circle, hsla(var(--mood-hue), 60%, 85%, 0.06) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(20px)',
        transition: 'left 0.3s ease-out, top 0.3s ease-out',
      }}
    />
  );
}
