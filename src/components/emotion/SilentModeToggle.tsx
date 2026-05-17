import { useEmotionStore } from '../../stores/emotion-store';

export function SilentModeToggle() {
  const responseMode = useEmotionStore((s) => s.responseMode);
  const setResponseMode = useEmotionStore((s) => s.setResponseMode);
  const isSilent = responseMode === 'silent';

  return (
    <button
      className={`silent-mode-toggle ${isSilent ? 'is-active' : ''}`}
      onClick={() => setResponseMode(isSilent ? 'empathy' : 'silent')}
    >
      🔇 无声陪伴
      <span>只是想说出来，不需要建议</span>
    </button>
  );
}
