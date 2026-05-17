import type { Variants } from 'framer-motion';

type MotionPresetName = 'home' | 'result' | 'secondary' | 'constellation';
type FloatPresetName = 'gentle' | 'orbital' | 'spotlight' | 'constellation';

const easeSoft: [number, number, number, number] = [0.22, 1, 0.36, 1];
const easeGlide: [number, number, number, number] = [0.16, 1, 0.3, 1];
const easeBreathe: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

export const motionTokens = {
  easing: {
    soft: easeSoft,
    glide: easeGlide,
    breathe: easeBreathe,
  },
  reveal: {
    home: { duration: 0.72, distance: 28, delayStep: 0.08, blur: 10 },
    result: { duration: 0.82, distance: 34, delayStep: 0.12, blur: 14 },
    secondary: { duration: 0.62, distance: 22, delayStep: 0.06, blur: 8 },
    constellation: { duration: 1.2, distance: 0, delayStep: 0.15, blur: 8 },
  },
  stagger: {
    home: { staggerChildren: 0.1, delayChildren: 0.08 },
    result: { staggerChildren: 0.16, delayChildren: 0.12 },
    secondary: { staggerChildren: 0.08, delayChildren: 0.05 },
    constellation: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
  float: {
    gentle: { duration: 8, y: 10, x: 0, scale: 0.02, opacity: [0.92, 1, 0.94] as number[] },
    orbital: { duration: 10, y: 14, x: 8, scale: 0.03, opacity: [0.9, 1, 0.92] as number[] },
    spotlight: { duration: 6.8, y: 8, x: 0, scale: 0.04, opacity: [0.88, 1, 0.9] as number[] },
    constellation: { duration: 15, y: 18, x: 12, scale: 0.04, opacity: [0.85, 1, 0.88] as number[] },
  },
};

export function createFadeVariants(
  preset: MotionPresetName = 'secondary',
  delay = 0
): Variants {
  const config = motionTokens.reveal[preset];

  return {
    hidden: {
      opacity: 0,
      filter: `blur(${config.blur}px)`,
    },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      transition: {
        duration: config.duration,
        delay,
        ease: motionTokens.easing.soft,
      },
    },
  };
}

export function createSlideUpVariants(
  preset: MotionPresetName = 'secondary',
  delay = 0,
  distance?: number
): Variants {
  const config = motionTokens.reveal[preset];

  return {
    hidden: {
      opacity: 0,
      y: distance ?? config.distance,
      filter: `blur(${config.blur}px)`,
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: config.duration,
        delay,
        ease: motionTokens.easing.glide,
      },
    },
  };
}

export function createStaggerContainerVariants(
  preset: MotionPresetName = 'secondary'
): Variants {
  const config = motionTokens.stagger[preset];

  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: config.delayChildren,
        staggerChildren: config.staggerChildren,
      },
    },
  };
}

export function createStaggerItemVariants(
  preset: MotionPresetName = 'secondary'
): Variants {
  return createSlideUpVariants(preset);
}

export function getFloatPreset(preset: FloatPresetName = 'gentle') {
  return motionTokens.float[preset];
}
