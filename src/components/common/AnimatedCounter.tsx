import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

interface AnimatedCounterProps {
  value: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  className = '',
  prefix = '',
  suffix = '',
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const reducedMotion = shouldReduceMotion();

  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  if (reducedMotion) {
    return (
      <span className={className}>
        {prefix}
        {displayValue}
        {suffix}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center overflow-hidden leading-none ${className}`} aria-live="polite">
      {prefix}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={displayValue}
          initial={{ y: 8, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -8, opacity: 0, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="inline-block"
        >
          {displayValue}
        </motion.span>
      </AnimatePresence>
      {suffix}
    </span>
  );
};
