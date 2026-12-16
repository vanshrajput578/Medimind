import React from 'react';
import { motion } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

interface AnimatedProgressRingProps {
  value: number; // e.g. 2
  total: number; // e.g. 4
  size?: number; // diameter in px (default 56)
  strokeWidth?: number; // stroke width (default 5)
  showLabel?: boolean;
  className?: string;
  colorClass?: string;
  bgColorClass?: string;
  label?: string;
}

export const AnimatedProgressRing: React.FC<AnimatedProgressRingProps> = ({
  value,
  total,
  size = 56,
  strokeWidth = 5,
  showLabel = true,
  className = '',
  colorClass = 'text-teal-600 dark:text-teal-400',
  bgColorClass = 'text-slate-200 dark:text-slate-700/60',
  label,
}) => {
  const reducedMotion = shouldReduceMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={label || `${value} of ${total} completed`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="rotate-[-90deg] overflow-visible"
      >
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className={bgColorClass}
        />

        {/* Animated fill circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={circumference}
          initial={reducedMotion ? { strokeDashoffset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className={colorClass}
        />
      </svg>

      {/* Accessible readable text in the center */}
      {showLabel && (
        <span className="absolute text-[11px] font-bold text-slate-900 dark:text-white">
          {value}
          <span className="text-[9px] font-normal text-slate-400">/{total}</span>
        </span>
      )}
    </div>
  );
};
