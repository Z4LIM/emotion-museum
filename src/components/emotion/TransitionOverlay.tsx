import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isVisible: boolean;
}

export function TransitionOverlay({ isVisible }: Props) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[90] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            background: 'linear-gradient(180deg, #f5f0ff 0%, #e8f4fd 50%, #fff5f9 100%)',
          }}
        />
      )}
    </AnimatePresence>
  );
}
