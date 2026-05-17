import { motion, AnimatePresence } from 'framer-motion';
import { useResonanceStore } from '../../stores/resonance-store';

interface WarmthCollectionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WarmthCollectionDrawer({ isOpen, onClose }: WarmthCollectionDrawerProps) {
  const { savedWarmth, unfavoriteSample } = useResonanceStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <div className="warmth-drawer is-open">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-soft-on-dark">⭐ 温暖收藏夹</h2>
                <button
                  onClick={onClose}
                  className="rounded-full p-2 text-muted-on-dark hover:text-soft-on-dark transition-colors"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-muted-on-dark mb-4">
                你已收藏了 {savedWarmth.length} 份温暖
              </p>

              {savedWarmth.length === 0 ? (
                <p className="text-sm text-muted-on-dark text-center py-8">
                  还没有收藏任何温暖，在同频样本中点击 ⭐ 即可收藏
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {savedWarmth.map(warmth => (
                    <div key={warmth.id} className="glass-card p-4">
                      <p className="text-sm text-soft-on-dark mb-2">"{warmth.content}"</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-on-dark">❤️ {warmth.likedCount}人共鸣</span>
                        <button
                          onClick={() => unfavoriteSample(warmth.sampleId)}
                          className="text-xs text-muted-on-dark hover:text-soft-on-dark transition-colors"
                        >
                          取消收藏
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
