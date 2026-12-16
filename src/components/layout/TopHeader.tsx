import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Activity, Moon, Sun, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { SPRING, TAP_SCALE, shouldReduceMotion } from '../../styles/motion';
import { hapticTap, hapticEmergency } from '../../utils/haptics';

export const TopHeader: React.FC = () => {
  const { theme, toggleTheme, setSosModalOpen, setActiveTab } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const reducedMotion = shouldReduceMotion();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSosClick = () => {
    hapticEmergency();
    setSosModalOpen(true);
  };

  const handleThemeToggle = () => {
    hapticTap();
    toggleTheme();
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        isScrolled
          ? 'glass-surface shadow-sm'
          : 'bg-white/70 dark:bg-slate-950/70 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60'
      }`}
    >
      <div className="max-w-[480px] sm:max-w-xl md:max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Brand Wordmark Zone */}
        <motion.button
          onClick={() => {
            hapticTap();
            setActiveTab('home');
          }}
          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
          transition={SPRING.snappy}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-xl min-h-[44px]"
          aria-label="MediMind Home"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-sm shadow-teal-600/25">
            <Activity className="w-4.5 h-4.5 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                MediMind
              </span>
              <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded-md">
                AI Health
              </span>
            </div>
          </div>
        </motion.button>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Always Visible SOS Button (Immediate activation) */}
          <motion.button
            onClick={handleSosClick}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.bouncy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold tracking-wide shadow-sm shadow-red-600/30 transition-colors min-h-[44px] min-w-[44px] justify-center"
            aria-label="Emergency SOS Helpline"
          >
            <ShieldAlert className="w-4 h-4 animate-pulse" />
            <span>SOS</span>
          </motion.button>

          {/* Theme Toggle */}
          <motion.button
            onClick={handleThemeToggle}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.snappy}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px]"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
};

