/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHeader } from './components/layout/TopHeader';
import { BottomNav } from './components/layout/BottomNav';
import { HomeView } from './components/home/HomeView';
import { AIChatView } from './components/chat/AIChatView';
import { DoctorsView } from './components/doctors/DoctorsView';
import { DoctorDetailModal } from './components/doctors/DoctorDetailModal';
import { BookingFlowModal } from './components/doctors/BookingFlowModal';
import { AppointmentsView } from './components/appointments/AppointmentsView';
import { VideoConsultationModal } from './components/appointments/VideoConsultationModal';
import { ProfileView } from './components/profile/ProfileView';
import { SOSModal } from './components/common/SOSModal';
import { ConsentModal } from './components/common/ConsentModal';
import { NotificationToast } from './components/common/NotificationToast';
import { SplashScreen } from './components/common/SplashScreen';
import { AnimatePresence, motion } from 'motion/react';
import { DURATION, shouldReduceMotion } from './styles/motion';

const MainLayout: React.FC = () => {
  const { activeTab } = useApp();
  const reducedMotion = shouldReduceMotion();
  const [splashDone, setSplashDone] = React.useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(sessionStorage.getItem('medimate_splash_shown') || window.location.search.includes('autostart=1'));
  });

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors selection:bg-teal-500 selection:text-white overflow-x-hidden">
      {/* Ambient background refraction blobs for Liquid Glass optics */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[380px] h-[380px] rounded-full bg-teal-500/14 dark:bg-teal-500/10 blur-[80px]" />
        <div className="absolute top-1/3 -left-20 w-[300px] h-[300px] rounded-full bg-emerald-500/12 dark:bg-emerald-500/8 blur-[70px]" />
        <div className="absolute bottom-1/4 -right-20 w-[320px] h-[320px] rounded-full bg-cyan-500/12 dark:bg-cyan-500/8 blur-[75px]" />
      </div>

      {/* Top Bar with Brand & Emergency SOS */}
      <TopHeader />

      {/* Main Responsive Viewport Container (Centered, ergonomic 480px) */}
      <main className="relative z-10 flex-1 w-full max-w-[480px] sm:max-w-xl md:max-w-2xl mx-auto px-3 sm:px-4 pt-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: DURATION.fast }}
            className="w-full"
          >
            {activeTab === 'home' && <HomeView />}
            {activeTab === 'chat' && <AIChatView />}
            {activeTab === 'doctors' && <DoctorsView />}
            {activeTab === 'appointments' && <AppointmentsView />}
            {activeTab === 'profile' && <ProfileView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Fixed Bottom Navigation Anchor */}
      <BottomNav />

      {/* Dialogs and Modals */}
      <SOSModal />
      <ConsentModal />
      <DoctorDetailModal />
      <BookingFlowModal />
      <VideoConsultationModal />
      <NotificationToast />

      {/* Cold Start Logo Reveal Splash */}
      {!splashDone && <SplashScreen onComplete={() => setSplashDone(true)} />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

