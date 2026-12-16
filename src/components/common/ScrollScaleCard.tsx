import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

interface ScrollScaleCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  layoutId?: string;
}

export const ScrollScaleCard: React.FC<ScrollScaleCardProps> = ({
  children,
  className = '',
  onClick,
  layoutId,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = shouldReduceMotion();

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'center center'],
  });

  // Scale smoothly from 0.94 -> 1 as it enters towards viewport center
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.85, 1]);

  if (reducedMotion) {
    return (
      <div ref={cardRef} className={className} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={cardRef}
      style={{ scale, opacity }}
      layoutId={layoutId}
      className={className}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
};
