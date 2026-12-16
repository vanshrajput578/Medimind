import React from 'react';
import { motion } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface AiBreathingOrbProps {
  state?: OrbState;
  audioLevel?: number; // 0 to 1 real microphone amplitude
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AiBreathingOrb: React.FC<AiBreathingOrbProps> = ({
  state = 'idle',
  audioLevel = 0,
  size = 'md',
  className = '',
}) => {
  const reducedMotion = shouldReduceMotion();

  const sizePixels = {
    sm: 64,
    md: 110,
    lg: 160,
  }[size];

  // Map state to animation parameters
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';
  const isSpeaking = state === 'speaking';

  // Listening scale reacts to real audio amplitude
  const dynamicListeningScale = isListening ? 1 + Math.min(audioLevel * 0.45, 0.5) : 1;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: sizePixels, height: sizePixels }}
      role="img"
      aria-label={`MediMind AI assistant is ${state}`}
    >
      {/* Outer Halo / Aura Ring (responsive to state) */}
      <motion.div
        animate={
          reducedMotion
            ? { opacity: 0.6 }
            : isListening
            ? {
                scale: [1, 1.25 + audioLevel * 0.4, 1],
                opacity: [0.3, 0.7, 0.3],
                transition: { repeat: Infinity, duration: 1.4, ease: 'easeInOut' },
              }
            : isThinking
            ? {
                scale: [1, 1.15, 1],
                opacity: [0.4, 0.8, 0.4],
                transition: { repeat: Infinity, duration: 1.1, ease: 'easeInOut' },
              }
            : isSpeaking
            ? {
                scale: [1, 1.2, 1],
                opacity: [0.35, 0.65, 0.35],
                transition: { repeat: Infinity, duration: 0.8, ease: 'easeInOut' },
              }
            : {
                // Idle breathing: slow, calm, serene
                scale: [0.96, 1.08, 0.96],
                opacity: [0.25, 0.45, 0.25],
                transition: { repeat: Infinity, duration: 3.6, ease: 'easeInOut' },
              }
        }
        className="absolute inset-0 rounded-full bg-teal-500/25 dark:bg-teal-400/20 blur-xl pointer-events-none"
      />

      {/* Main Core Orb (SVG with Internal Mesh Gradient and Clip Path) */}
      <motion.div
        animate={
          reducedMotion
            ? {}
            : isListening
            ? { scale: dynamicListeningScale }
            : isThinking
            ? { scale: [0.97, 1.03, 0.97], transition: { repeat: Infinity, duration: 1.2 } }
            : isSpeaking
            ? { scale: [0.96, 1.06, 0.96], transition: { repeat: Infinity, duration: 0.65 } }
            : {
                scale: [0.96, 1.04, 0.96],
                transition: { repeat: Infinity, duration: 3.6, ease: 'easeInOut' },
              }
        }
        className="relative w-full h-full rounded-full overflow-hidden shadow-xl shadow-teal-700/25 dark:shadow-teal-900/40 border border-teal-300/40 dark:border-teal-400/30"
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Linear gradients for deep spherical look */}
            <radialGradient id="orbShine" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
              <stop offset="45%" stopColor="#2dd4bf" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="orbCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f766e" />
              <stop offset="50%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>

            <linearGradient id="thinkingGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>

            <filter id="orbBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* Base sphere fill */}
          <circle cx="50" cy="50" r="48" fill="url(#orbCoreGrad)" />

          {/* Swirling Internal Gradient Ring (only active during thinking/speaking, confined inside orb) */}
          <motion.g
            animate={
              reducedMotion
                ? {}
                : isThinking
                ? { rotate: 360 }
                : isSpeaking
                ? { rotate: [0, 180, 360] }
                : { rotate: [0, 90, 0] }
            }
            transition={{
              repeat: Infinity,
              duration: isThinking ? 2.2 : isSpeaking ? 3.5 : 9,
              ease: 'linear',
            }}
            style={{ transformOrigin: '50px 50px' }}
          >
            <circle
              cx="45"
              cy="45"
              r="34"
              fill="url(#thinkingGrad)"
              opacity={isThinking ? 0.75 : 0.45}
              filter="url(#orbBlur)"
            />
            <circle
              cx="55"
              cy="58"
              r="26"
              fill="#06b6d4"
              opacity={isThinking ? 0.65 : 0.35}
              filter="url(#orbBlur)"
            />
          </motion.g>

          {/* Core light reflection for 3D glass look */}
          <ellipse
            cx="42"
            cy="36"
            rx="24"
            ry="18"
            fill="url(#orbShine)"
            opacity="0.85"
          />

          {/* Subsurface glow spot */}
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.5"
          />
        </svg>
      </motion.div>

      {/* Real-time audio waveform indicator rings when listening */}
      {isListening && (
        <motion.div
          animate={
            reducedMotion
              ? {}
              : {
                  scale: [1, 1.45],
                  opacity: [0.6, 0],
                }
          }
          transition={{ repeat: Infinity, duration: 1.1, ease: 'easeOut' }}
          className="absolute inset-0 rounded-full border-2 border-teal-400 pointer-events-none"
        />
      )}
    </div>
  );
};
