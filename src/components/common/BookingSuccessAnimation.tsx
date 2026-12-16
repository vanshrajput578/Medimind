import React from 'react';
import { motion } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

interface BookingSuccessAnimationProps {
  className?: string;
}

export const BookingSuccessAnimation: React.FC<BookingSuccessAnimationProps> = ({
  className = '',
}) => {
  const reducedMotion = shouldReduceMotion();

  // 12 gentle confetti particles with subtle pastel health colors
  const confettiParticles = [
    { angle: 0, distance: 44, color: '#14b8a6', size: 6 },
    { angle: 30, distance: 52, color: '#10b981', size: 5 },
    { angle: 65, distance: 48, color: '#06b6d4', size: 7 },
    { angle: 100, distance: 50, color: '#3b82f6', size: 5 },
    { angle: 140, distance: 45, color: '#8b5cf6', size: 6 },
    { angle: 180, distance: 54, color: '#ec4899', size: 5 },
    { angle: 220, distance: 48, color: '#14b8a6', size: 6 },
    { angle: 260, distance: 52, color: '#10b981', size: 7 },
    { angle: 300, distance: 46, color: '#06b6d4', size: 5 },
    { angle: 330, distance: 50, color: '#f59e0b', size: 6 },
    { angle: 45, distance: 36, color: '#10b981', size: 4 },
    { angle: 200, distance: 38, color: '#3b82f6', size: 4 },
  ];

  return (
    <div className={`relative w-24 h-24 mx-auto flex items-center justify-center ${className}`}>
      {/* Gentle Confetti Burst */}
      {!reducedMotion &&
        confettiParticles.map((p, i) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * p.distance;
          const y = Math.sin(rad) * p.distance;

          return (
            <motion.div
              key={i}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
              animate={{
                x,
                y,
                opacity: [0, 1, 0.8, 0],
                scale: [0, 1.2, 1, 0],
                rotate: [0, 180],
              }}
              transition={{
                duration: 0.85,
                delay: 0.18 + i * 0.02,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                backgroundColor: p.color,
                width: p.size,
                height: p.size,
                borderRadius: i % 2 === 0 ? '50%' : '2px',
              }}
              className="absolute z-0 pointer-events-none"
            />
          );
        })}

      {/* Main Circular Badge */}
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.05 }}
        className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 border-2 border-emerald-400 dark:border-emerald-500 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 relative z-10"
      >
        {/* Animated Checkmark SVG Path Draw */}
        <svg
          viewBox="0 0 24 24"
          className="w-9 h-9 stroke-emerald-600 dark:stroke-emerald-400"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <motion.path
            d="M5 13l4 4L19 7"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 0.45,
              delay: 0.22,
              ease: 'easeOut',
            }}
          />
        </svg>
      </motion.div>
    </div>
  );
};
