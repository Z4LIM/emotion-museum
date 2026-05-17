import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Moon, Music } from 'lucide-react';
import { useAudio } from '../../lib/useAudio';

export function AudioControl() {
  const { isPlaying, isMuted, mode, volume, togglePlay, toggleMute, toggleQuietMode } = useAudio('/audio.mp3');

  return (
    <div className="fixed bottom-6 left-6 z-50 flex items-end gap-2">
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            className="flex items-center gap-1.5"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
          >
            <motion.button
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white/70 hover:text-white hover:bg-white/25 transition-all"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleMute}
              title={isMuted ? '取消静音' : '静音'}
            >
              <AnimatePresence mode="wait">
                {isMuted ? (
                  <motion.div
                    key="muted"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <VolumeX className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="unmuted"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Volume2 className="w-4 h-4" />
                  </motion.div>
                )}
              </AnimatePresence>

              {volume > 0 && !isMuted && (
                <motion.div
                  className="absolute -bottom-0.5 left-1 right-1 h-0.5 rounded-full bg-white/30 overflow-hidden"
                >
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400"
                    animate={{ width: (volume * 100) + '%' }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.div>
              )}
            </motion.button>

            <motion.button
              className={'flex h-9 items-center gap-1.5 rounded-full px-3 backdrop-blur-md border transition-all text-xs font-medium ' + (
                mode === 'quiet'
                  ? 'bg-indigo-500/30 border-indigo-400/40 text-indigo-200'
                  : 'bg-white/15 border-white/20 text-white/70 hover:text-white hover:bg-white/25'
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleQuietMode}
              title={mode === 'quiet' ? '退出安静模式' : '安静模式'}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{mode === 'quiet' ? '安静中' : '安静'}</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className={'flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md border transition-all ' + (
          isPlaying
            ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/40 border-purple-300/30 text-white shadow-lg shadow-purple-500/20'
            : 'bg-white/15 border-white/20 text-white/60 hover:text-white hover:bg-white/25'
        )}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={togglePlay}
        title={isPlaying ? '暂停音乐' : '播放音乐'}
      >
        <AnimatePresence mode="wait">
          {isPlaying ? (
            <motion.div
              key="playing"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <Music className="w-4 h-4" />
              <motion.div
                className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-pink-400"
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="paused"
              initial={{ scale: 0, rotate: 180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: -180 }}
              transition={{ duration: 0.3 }}
            >
              <Music className="w-4 h-4" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}