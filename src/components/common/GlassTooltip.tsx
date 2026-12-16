import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

interface GlassTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom';
  className?: string;
}

export const GlassTooltip: React.FC<GlassTooltipProps> = ({
  content,
  children,
  position = 'top',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const reducedMotion = shouldReduceMotion();

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={() => setIsOpen(false)}
    >
      {children}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: position === 'top' ? 4 : -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: position === 'top' ? 4 : -4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            style={{ transformOrigin: position === 'top' ? 'bottom center' : 'top center' }}
            className={`absolute z-50 px-2.5 py-1.5 rounded-xl glass-surface shadow-xl text-[11px] font-medium text-slate-900 dark:text-white pointer-events-none whitespace-nowrap border border-white/20 dark:border-white/10 ${
              position === 'top'
                ? 'bottom-full mb-1.5 left-1/2 -translate-x-1/2'
                : 'top-full mt-1.5 left-1/2 -translate-x-1/2'
            } ${className}`}
            role="tooltip"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
