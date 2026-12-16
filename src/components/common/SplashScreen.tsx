import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HeartPulse, Sparkles, ArrowRight } from 'lucide-react';
import { SPRING, shouldReduceMotion } from '../../styles/motion';

interface SplashScreenProps {
  onComplete: () => void;
}

const SPLASH_SESSION_KEY = 'medimate_splash_shown';

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);
  const reducedMotion = shouldReduceMotion();

  const handleFinish = () => {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, 'true');
    } catch {
      // ignore storage access issues
    }
    setIsVisible(false);
    setTimeout(onComplete, 220);
  };

  useEffect(() => {
    // Check if splash has already been shown in this session or autostart requested
    const alreadyShown = typeof window !== 'undefined' && sessionStorage.getItem(SPLASH_SESSION_KEY);
    const hasAutostart = typeof window !== 'undefined' && window.location.search.includes('autostart=1');

    if (alreadyShown || hasAutostart) {
      setIsVisible(false);
      onComplete();
      return;
    }

    // 900 ms max reveal duration as required
    const timer = setTimeout(() => {
      handleFinish();
    }, 900);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          onClick={handleFinish}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 text-white cursor-pointer select-none overflow-hidden"
          role="dialog"
          aria-label="Welcome to MediMind"
        >
          {/* Subtle background glow */}
          <div className="absolute w-[340px] h-[340px] rounded-full bg-teal-500/20 blur-[90px] pointer-events-none" />
          <div className="absolute w-[220px] h-[220px] rounded-full bg-emerald-500/15 blur-[60px] pointer-events-none -top-10" />

          {/* Logo Reveal Container (Scale 0.8 -> 1, soft glow, 900ms) */}
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={reducedMotion ? { duration: 0.3 } : { ...SPRING.soft, duration: 0.7 }}
            className="flex flex-col items-center space-y-4 text-center px-6 relative z-10"
          >
            {/* Logo Emblem */}
            <div className="relative">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center shadow-2xl shadow-teal-500/40 border border-teal-300/30">
                <HeartPulse className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -inset-1.5 rounded-3xl bg-teal-400/20 blur-md -z-10 animate-pulse" />
            </div>

            {/* Title & Slogan */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1.5">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Medi<span className="text-teal-400">Mind</span>
                </h1>
                <Sparkles className="w-4 h-4 text-teal-300" />
              </div>
              <p className="text-xs text-slate-400 max-w-xs font-medium">
                Clinical-grade AI triage & verified care network
              </p>
            </div>
          </motion.div>

          {/* Tap to skip prompt */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            transition={{ delay: 0.3, duration: 0.3 }}
            className="absolute bottom-10 flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
          >
            <span>Tap anywhere to continue</span>
            <ArrowRight className="w-3 h-3" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
