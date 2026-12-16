import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, MessageSquare, Users, Calendar, User } from 'lucide-react';
import { motion } from 'motion/react';
import { SPRING, TAP_SCALE, shouldReduceMotion } from '../../styles/motion';
import { hapticTap } from '../../utils/haptics';
import { AnimatedCounter } from '../common/AnimatedCounter';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, appointments } = useApp();
  const reducedMotion = shouldReduceMotion();

  const upcomingCount = appointments.filter((a) => a.status === 'upcoming').length;

  interface TabItem {
    id: 'home' | 'chat' | 'doctors' | 'appointments' | 'profile';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }

  const tabs: TabItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'doctors', label: 'Doctors', icon: Users },
    { id: 'appointments', label: 'Bookings', icon: Calendar, badge: upcomingCount },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleTabClick = (tabId: TabItem['id']) => {
    if (tabId !== activeTab) {
      hapticTap();
      setActiveTab(tabId);
    }
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 glass-surface pb-safe transition-colors"
      aria-label="Main Navigation"
    >
      <div className="max-w-[480px] sm:max-w-xl md:max-w-3xl mx-auto grid grid-cols-5 h-16 items-center px-1 relative">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <motion.button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
              transition={SPRING.snappy}
              className={`relative flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] z-10 transition-colors ${
                isActive
                  ? 'text-teal-700 dark:text-teal-300 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Morphing glass pill indicator behind active tab */}
              {isActive && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-y-1.5 inset-x-1.5 rounded-2xl bg-teal-500/12 dark:bg-teal-400/15 border border-teal-500/20 shadow-sm"
                  transition={SPRING.snappy}
                />
              )}

              <div className="relative z-10">
                <motion.div
                  animate={isActive && !reducedMotion ? { scale: 1.12 } : { scale: 1 }}
                  transition={SPRING.bouncy}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'
                    }`}
                  />
                </motion.div>
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                    <AnimatedCounter value={tab.badge} />
                  </span>
                ) : null}
              </div>
              <span className="relative z-10 text-[10.5px] tracking-tight mt-1 whitespace-nowrap font-medium">
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};

