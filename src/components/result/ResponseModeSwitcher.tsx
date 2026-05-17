import { AiResponseContentMode } from '../../types';

const MODES: { key: AiResponseContentMode; emoji: string; label: string }[] = [
  { key: 'empathy', emoji: '🫂', label: '共情倾听' },
  { key: 'action', emoji: '💡', label: '微小行动' },
  { key: 'perspective', emoji: '✨', label: '视角转换' },
];

interface ResponseModeSwitcherProps {
  mode: AiResponseContentMode;
  onChangeMode: (mode: AiResponseContentMode) => void;
}

export function ResponseModeSwitcher({ mode, onChangeMode }: ResponseModeSwitcherProps) {
  return (
    <div className="mode-switcher">
      {MODES.map((m) => (
        <button
          key={m.key}
          className={`mode-switcher-item ${m.key === mode ? 'is-active' : ''}`}
          onClick={() => onChangeMode(m.key)}
        >
          {m.emoji} {m.label}
        </button>
      ))}
    </div>
  );
}
