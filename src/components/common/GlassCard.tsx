import React, { useRef, useState, useCallback } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { SPRING, TAP_SCALE, shouldReduceMotion } from '../../styles/motion';
import { hapticTap } from '../../utils/haptics';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  interactive?: boolean;
  spotlight?: boolean;
  subtle?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  interactive = false,
  spotlight = true,
  subtle = false,
  className = '',
  onClick,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const [isActive, setIsActive] = useState(false);
  const reducedMotion = shouldReduceMotion();

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!spotlight) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, [spotlight]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setIsActive(true);
    handlePointerMove(e);
  }, [handlePointerMove]);

  const handlePointerUp = useCallback(() => {
    setIsActive(false);
  }, []);

  const handlePointerLeave = useCallback(() => {
    setCoords(null);
    setIsActive(false);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (interactive) {
      hapticTap();
    }
    onClick?.(e);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      whileTap={interactive && !reducedMotion ? { scale: TAP_SCALE } : undefined}
      transition={SPRING.snappy}
      className={`relative overflow-hidden ${
        subtle ? 'glass-surface-subtle' : 'glass-surface'
      } rounded-3xl ${
        interactive ? 'cursor-pointer select-none active:brightness-[0.98]' : ''
      } ${className}`}
      {...rest}
    >
      {/* Touch-reactive spotlight light following finger/cursor */}
      {spotlight && coords && (
        <div
          className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-150"
          style={{
            opacity: isActive ? 0.35 : 0.18,
            background: `radial-gradient(220px circle at ${coords.x}px ${coords.y}px, rgba(20, 184, 166, 0.3), rgba(255, 255, 255, 0.12), transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};
