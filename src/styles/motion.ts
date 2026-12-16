import { type Transition, type TargetAndTransition } from 'motion/react';

export const DURATION = {
  micro: 0.1,    // 100ms
  fast: 0.18,    // 180ms
  normal: 0.26,  // 260ms
  slow: 0.42,    // 420ms
} as const;

export const SPRING = {
  soft: {
    type: 'spring',
    stiffness: 170,
    damping: 24,
  } as Transition,
  snappy: {
    type: 'spring',
    stiffness: 300,
    damping: 28,
  } as Transition,
  bouncy: {
    type: 'spring',
    stiffness: 420,
    damping: 20,
  } as Transition,
} as const;

export const TAP_SCALE = 0.96;

/** Check whether user prefers reduced motion */
export function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Check whether device is low-powered (concurrency <= 4) */
export function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return (navigator.hardwareConcurrency || 4) <= 4;
}

/** Staggered entrance variants for list/card containers */
export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05, // 50ms stagger
      delayChildren: 0.02,
    },
  },
};

/** Staggered item: rises 16px, scales 0.96 -> 1, once only */
export const fadeUpItemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING.soft,
  },
};

/** Shared-axis horizontal step transitions (for multi-step booking) */
export const sharedAxisStepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 32 : -32,
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: SPRING.snappy,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 32 : -32,
    opacity: 0,
    scale: 0.98,
    transition: { duration: DURATION.fast },
  }),
};

/** Form field validation shake animation */
export const shakeAnimation: TargetAndTransition = {
  x: [-8, 8, -6, 6, -3, 3, 0],
  transition: { duration: 0.32, ease: [0.42, 0, 0.58, 1] },
};
