import { motion } from 'framer-motion';
import { FrequencySampleCardInteractive } from './FrequencySampleCardInteractive.tsx';
import type { FrequencySample } from '../../types';
import { StaggerChildren, itemVariants } from '../motion';

interface FrequencySampleGridProps {
  samples: FrequencySample[];
  theme?: 'light' | 'dark';
}

export function FrequencySampleGrid({ samples, theme = 'light' }: FrequencySampleGridProps) {
  return (
    <div className="space-y-4">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm text-white/40 text-center mb-4"
      >
        这些声音，与你此刻的心情产生了共鸣
      </motion.p>
      <StaggerChildren preset="result" staggerDelay={0.12}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {samples.map((sample) => (
            <motion.div key={sample.id} variants={itemVariants}>
              <FrequencySampleCardInteractive sample={sample} theme={theme} />
            </motion.div>
          ))}
        </div>
      </StaggerChildren>
    </div>
  );
}
