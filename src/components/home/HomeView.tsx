import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTY_META } from '../../data/doctorsData';
import { SpecialtyType } from '../../types';
import {
  Search,
  Video,
  Clock,
  ChevronRight,
  ShieldAlert,
  Pill,
  Check,
  Stethoscope,
  HeartPulse,
  Sparkles,
  Baby,
  UserCheck,
  Activity,
  Ear,
  Brain,
  ArrowRight,
  Info,
} from 'lucide-react';
import { calculateAdherence, getTodayDateString } from '../../utils/medicineUtils';
import { formatAppointmentDate } from '../../utils/appointmentUtils';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  fadeUpItemVariants,
  staggerContainerVariants,
  SPRING,
  TAP_SCALE,
  shouldReduceMotion,
} from '../../styles/motion';
import { GlassCard } from '../common/GlassCard';
import { hapticTap, hapticEmergency, hapticSuccess } from '../../utils/haptics';
import { AnimatedProgressRing } from '../common/AnimatedProgressRing';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { WeeklyAdherenceChart } from '../medicines/WeeklyAdherenceChart';
import { ScrollScaleCard } from '../common/ScrollScaleCard';
import { GlassTooltip } from '../common/GlassTooltip';

export const HomeView: React.FC = () => {
  const {
    userProfile,
    setActiveTab,
    setSelectedSpecialtyFilter,
    setActiveVideoAppointment,
    setSosModalOpen,
    appointments,
    medicines,
    doctors,
    toggleMedicineCheck,
    setChatMessages,
  } = useApp();

  const [searchSymptom, setSearchSymptom] = useState('');
  const reducedMotion = shouldReduceMotion();

  // Find nearest upcoming appointment
  const upcomingAppointment = appointments
    .filter((a) => a.status === 'upcoming')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  // Adherence calculation
  const todayStr = getTodayDateString();
  const adherence = calculateAdherence(medicines, todayStr);

  const { scrollY } = useScroll();
  const headerParallax = useTransform(scrollY, [0, 200], [0, 20]);

  const handleSymptomClick = (symptom: string) => {
    hapticTap();
    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: `I am experiencing ${symptom}. Can you help me understand what might cause this and what home care or specialty I should consider?`,
      timestamp: Date.now(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setActiveTab('chat');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchSymptom.trim()) return;
    hapticTap();
    const text = searchSymptom.trim();
    setSearchSymptom('');
    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: text,
      timestamp: Date.now(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setActiveTab('chat');
  };

  const handleSpecialtyClick = (specialty: SpecialtyType) => {
    hapticTap();
    setSelectedSpecialtyFilter(specialty);
    setActiveTab('doctors');
  };

  const specialtyIcons: Record<string, React.ReactNode> = {
    Stethoscope: <Stethoscope className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
    HeartPulse: <HeartPulse className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    Sparkles: <Sparkles className="w-5 h-5 text-pink-600 dark:text-pink-400" />,
    Baby: <Baby className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    UserCheck: <UserCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    Activity: <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
    Ear: <Ear className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
    Brain: <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-24 pt-1"
    >
      {/* 1. Greeting & Hero Banner with soft parallax (max 20px) */}
      <motion.div
        variants={fadeUpItemVariants}
        style={reducedMotion ? undefined : { y: headerParallax }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-700 text-white p-6 shadow-xl shadow-teal-900/15"
      >
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-100">
                {getTimeGreeting()},
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white mt-0.5">
                {userProfile.name || 'Friend'}
              </h1>
            </div>
            <motion.button
              onClick={() => {
                hapticEmergency();
                setSosModalOpen(true);
              }}
              whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
              transition={SPRING.snappy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-semibold transition-all border border-white/20 min-h-[38px]"
              aria-label="Open emergency helpline"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-300 animate-pulse" />
              <span>Helpline 112 / 108</span>
            </motion.button>
          </div>

          <p className="text-xs text-teal-50 max-w-md leading-relaxed">
            How are you feeling today? Describe any symptom in English, Hindi, or Hinglish for instant AI triage guidance.
          </p>

          {/* Ask AI Input Bar with Liquid Glass */}
          <form onSubmit={handleSearchSubmit} className="relative mt-2">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchSymptom}
                onChange={(e) => setSearchSymptom(e.target.value)}
                placeholder="Ask AI: e.g. 'Fever since yesterday' or 'sir dard'..."
                className="w-full h-12 pl-10 pr-24 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-xs shadow-md focus:outline-none focus:ring-2 focus:ring-teal-300 transition-all"
              />
              <motion.button
                type="submit"
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                transition={SPRING.snappy}
                className="absolute right-1.5 h-9 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1 transition-all"
              >
                <span>Ask AI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </form>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-8 -bottom-10 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute right-1/4 -top-12 w-32 h-32 rounded-full bg-emerald-400/20 blur-xl pointer-events-none" />
      </motion.div>

      {/* 2. Quick Symptom Chips with Edge Fade Mask */}
      <motion.div variants={fadeUpItemVariants} className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Common Symptoms
          </h2>
          <span className="text-[11px] text-teal-600 dark:text-teal-400">
            Tap for instant triage
          </span>
        </div>
        <div className="scroll-mask-edges flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x px-1">
          {[
            { label: 'Fever', query: 'fever and mild chills' },
            { label: 'Headache', query: 'throbbing headache' },
            { label: 'Stomach pain', query: 'stomach ache and cramps' },
            { label: 'Skin problem', query: 'skin rash with itching' },
            { label: 'Cold & cough', query: 'running nose, dry cough and sore throat' },
            { label: 'Body ache', query: 'fatigue and general body ache' },
          ].map((item) => (
            <motion.button
              key={item.label}
              onClick={() => handleSymptomClick(item.query)}
              whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
              transition={SPRING.snappy}
              className="px-3.5 py-2 rounded-xl glass-surface text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 whitespace-nowrap active:brightness-95 transition-colors min-h-[44px] flex items-center gap-1.5 snap-start shrink-0"
            >
              <span>{item.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* 3. Upcoming Appointment Card (if available) */}
      {upcomingAppointment && (
        <motion.div variants={fadeUpItemVariants}>
          <GlassCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-teal-500" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Next Scheduled Visit
                </span>
              </div>
              <motion.button
                onClick={() => {
                  hapticTap();
                  setActiveTab('appointments');
                }}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                className="text-xs font-medium text-teal-600 dark:text-teal-400 flex items-center gap-0.5 hover:underline"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {upcomingAppointment.doctorName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {upcomingAppointment.doctorSpecialty} · {upcomingAppointment.isOnline ? 'Online Video' : 'In-Person Clinic'}
                </p>
              </div>
              <div className="px-3 py-1 rounded-xl bg-teal-50/80 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-bold text-center">
                <div>{formatAppointmentDate(upcomingAppointment.date)}</div>
                <div className="text-[11px] font-normal">{upcomingAppointment.timeSlot}</div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              {upcomingAppointment.isOnline ? (
                <motion.button
                  onClick={() => {
                    hapticTap();
                    setActiveVideoAppointment(upcomingAppointment);
                  }}
                  whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                  transition={SPRING.snappy}
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm shadow-teal-600/25 transition-all min-h-[44px]"
                >
                  <Video className="w-4 h-4" />
                  <span>Join Video Consultation</span>
                </motion.button>
              ) : (
                <motion.button
                  onClick={() => {
                    hapticTap();
                    setActiveTab('appointments');
                  }}
                  whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                  transition={SPRING.snappy}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all min-h-[44px]"
                >
                  <Clock className="w-4 h-4" />
                  <span>View Clinic Directions</span>
                </motion.button>
              )}
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* 4. Specialties Grid (8 Specialties) */}
      <motion.div variants={fadeUpItemVariants} className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Medical Specialties
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified doctors available for in-person and tele-consult
            </p>
          </div>
          <button
            onClick={() => {
              hapticTap();
              setSelectedSpecialtyFilter('All');
              setActiveTab('doctors');
            }}
            className="text-xs font-medium text-teal-600 dark:text-teal-400 hover:underline"
          >
            All Doctors ({doctors.length})
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.keys(SPECIALTY_META) as SpecialtyType[]).map((spec) => {
            const meta = SPECIALTY_META[spec];
            const doctorCount = doctors.filter((d) => d.specialty === spec).length;

            return (
              <GlassCard
                key={spec}
                interactive
                layoutId={`specialty-tile-${spec}`}
                onClick={() => handleSpecialtyClick(spec)}
                className="p-3.5 hover:border-teal-400 dark:hover:border-teal-600 text-left transition-colors group flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {specialtyIcons[meta.iconName] || <Stethoscope className="w-5 h-5 text-teal-600" />}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                    {doctorCount} Docs
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {spec}
                  </div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {meta.description.split(',')[0]}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </motion.div>

      {/* 5. Today's Medicine Checklist with Progress Ring & Weekly Adherence */}
      <motion.div variants={fadeUpItemVariants}>
        <ScrollScaleCard>
          <GlassCard className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Animated Progress Ring for today's doses */}
                <AnimatedProgressRing
                  value={adherence.taken}
                  total={adherence.total}
                  size={48}
                  strokeWidth={4.5}
                  label="Today's medication completion"
                />
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Today's Medicine Tracker
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <span>Doses taken:</span>
                    <strong className="text-teal-600 dark:text-teal-400">
                      <AnimatedCounter value={adherence.taken} /> of {adherence.total}
                    </strong>
                    <span>({adherence.percentage}%)</span>
                  </p>
                </div>
              </div>
              <motion.button
                onClick={() => {
                  hapticTap();
                  setActiveTab('profile');
                }}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                className="text-xs text-teal-600 dark:text-teal-400 font-medium hover:underline"
              >
                Manage
              </motion.button>
            </div>

            {/* Medicines list for today */}
            <div className="space-y-2">
              {medicines.slice(0, 3).map((med) => {
                const isTaken = !!med.logs[todayStr];

                return (
                  <div
                    key={med.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {med.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {med.dosage} · {med.time} ({med.instructions.replace('_', ' ')})
                      </div>
                    </div>

                    <motion.button
                      onClick={() => {
                        if (!isTaken) hapticSuccess();
                        else hapticTap();
                        toggleMedicineCheck(med.id, todayStr);
                      }}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      transition={SPRING.snappy}
                      className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                        isTaken
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-700 text-slate-400 border border-slate-300 dark:border-slate-600 hover:border-emerald-500'
                      }`}
                      aria-label={isTaken ? `Mark ${med.name} as not taken` : `Mark ${med.name} as taken`}
                    >
                      <Check className={`w-4 h-4 ${isTaken ? 'stroke-[3]' : 'stroke-[2]'}`} />
                    </motion.button>
                  </div>
                );
              })}
            </div>

            {/* Weekly Adherence Chart drawing from real saved logs */}
            <WeeklyAdherenceChart medicines={medicines} className="mt-2" />
          </GlassCard>
        </ScrollScaleCard>
      </motion.div>

      {/* 6. Medical Disclaimer Note (Required verbatim) */}
      <motion.div
        variants={fadeUpItemVariants}
        className="flex items-start gap-3 p-4 rounded-2xl glass-surface-subtle text-xs text-slate-600 dark:text-slate-400"
      >
        <Info className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Important Clinical Notice:</strong> MediMind AI guidance is informational and not a substitute for a doctor. If you suspect an emergency, call 112 or 108 immediately.
        </div>
      </motion.div>
    </motion.div>
  );
};

