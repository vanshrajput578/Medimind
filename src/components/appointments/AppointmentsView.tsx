import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Appointment } from '../../types';
import { formatAppointmentDate, generateIcsCalendarContent, getAvailableSlots } from '../../utils/appointmentUtils';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Download,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  fadeUpItemVariants,
  staggerContainerVariants,
  SPRING,
  TAP_SCALE,
  shouldReduceMotion,
} from '../../styles/motion';
import { GlassCard } from '../common/GlassCard';
import { hapticTap, hapticSuccess, hapticError } from '../../utils/haptics';
import { SwipeableAppointmentCard } from './SwipeableAppointmentCard';
import { AnimatedCounter } from '../common/AnimatedCounter';

export const AppointmentsView: React.FC = () => {
  const {
    appointments,
    cancelAppointment,
    rescheduleAppointment,
    setActiveVideoAppointment,
    setActiveTab,
    setBookingDoctor,
    doctors,
    showNotification,
  } = useApp();

  const [activeTab, setActiveTabFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [reschedulingAppt, setReschedulingAppt] = useState<Appointment | null>(null);
  const [cancellingAppt, setCancellingAppt] = useState<Appointment | null>(null);

  // Reschedule form state
  const [newDate, setNewDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [newSlot, setNewSlot] = useState('11:30 AM');

  const reducedMotion = shouldReduceMotion();

  const upcomingList = appointments.filter((a) => a.status === 'upcoming');
  const pastList = appointments.filter((a) => a.status === 'completed' || a.status === 'cancelled');

  const displayedList = activeTab === 'upcoming' ? upcomingList : pastList;

  const handleDownloadCalendar = (appt: Appointment) => {
    hapticTap();
    const ics = generateIcsCalendarContent(appt);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `appointment-${appt.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('Calendar file (.ics) downloaded!', 'success');
  };

  const handleConfirmReschedule = () => {
    if (!reschedulingAppt) return;
    hapticSuccess();
    rescheduleAppointment(reschedulingAppt.id, newDate, newSlot);
    setReschedulingAppt(null);
  };

  const handleConfirmCancel = () => {
    if (!cancellingAppt) return;
    hapticError();
    cancelAppointment(cancellingAppt.id);
    setCancellingAppt(null);
  };

  const handleBookAgain = (appt: Appointment) => {
    hapticTap();
    const doc = doctors.find((d) => d.id === appt.doctorId) || doctors[0];
    setBookingDoctor(doc);
  };

  const rescheduleSlots = getAvailableSlots(newDate);

  return (
    <div className="space-y-4 pb-24 pt-1 max-w-full">
      {/* Header & Tabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              My Appointments
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage doctor visits, online video rooms, and schedules
            </p>
          </div>
          <motion.button
            onClick={() => {
              hapticTap();
              setActiveTab('doctors');
            }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.snappy}
            className="py-2 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-teal-600/25 transition-all min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Book New</span>
          </motion.button>
        </div>

        {/* Morphing Segmented Tab Controls */}
        <div className="flex items-center gap-1 p-1 rounded-2xl glass-surface">
          <motion.button
            onClick={() => {
              hapticTap();
              setActiveTabFilter('upcoming');
            }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all min-h-[40px] flex items-center justify-center gap-1.5 relative ${
              activeTab === 'upcoming'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Upcoming</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'upcoming'
                  ? 'bg-white/20 text-white'
                  : 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400'
              }`}
            >
              <AnimatedCounter value={upcomingList.length} />
            </span>
          </motion.button>

          <motion.button
            onClick={() => {
              hapticTap();
              setActiveTabFilter('past');
            }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all min-h-[40px] flex items-center justify-center gap-1.5 relative ${
              activeTab === 'past'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Past History</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'past'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <AnimatedCounter value={pastList.length} />
            </span>
          </motion.button>
        </div>
      </div>

      {/* Appointments List with Crossfade */}
      <AnimatePresence mode="wait">
        {displayedList.length === 0 ? (
          <motion.div
            key={`empty-${activeTab}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={SPRING.snappy}
          >
            <GlassCard className="text-center py-12 p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                No {activeTab === 'upcoming' ? 'upcoming' : 'past'} appointments
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {activeTab === 'upcoming'
                  ? 'Schedule a consultation with our experienced physicians or specialists.'
                  : 'Your past consultations and prescriptions will appear here.'}
              </p>
              <motion.button
                onClick={() => {
                  hapticTap();
                  setActiveTab('doctors');
                }}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                className="py-2.5 px-4 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors min-h-[44px]"
              >
                Find a Doctor
              </motion.button>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key={`list-${activeTab}`}
            variants={staggerContainerVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {displayedList.map((appt) => (
              <motion.div key={appt.id} variants={fadeUpItemVariants}>
                <SwipeableAppointmentCard
                  appt={appt}
                  onDownloadCalendar={handleDownloadCalendar}
                  onReschedule={(targetAppt) => {
                    hapticTap();
                    setReschedulingAppt(targetAppt);
                    setNewDate(targetAppt.date);
                    setNewSlot(targetAppt.timeSlot);
                  }}
                  onCancel={(targetAppt) => {
                    hapticTap();
                    setCancellingAppt(targetAppt);
                  }}
                  onJoinVideo={(targetAppt) => {
                    hapticTap();
                    setActiveVideoAppointment(targetAppt);
                  }}
                  onBookAgain={handleBookAgain}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reschedule Dialog Modal with Spring Physics */}
      <AnimatePresence>
        {reschedulingAppt && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setReschedulingAppt(null)}
          >
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0 }}
              transition={SPRING.snappy}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[480px] glass-surface rounded-3xl p-5 space-y-4 shadow-2xl"
            >
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Reschedule Appointment with {reschedulingAppt.doctorName}
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Select New Date
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 glass-surface text-xs text-slate-900 dark:text-white min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Select New Time Slot
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {rescheduleSlots.map((s) => (
                    <motion.button
                      key={s.time}
                      disabled={!s.available}
                      onClick={() => {
                        hapticTap();
                        setNewSlot(s.time);
                      }}
                      whileTap={reducedMotion || !s.available ? undefined : { scale: TAP_SCALE }}
                      className={`py-2 rounded-xl text-xs font-medium border min-h-[42px] ${
                        newSlot === s.time
                          ? 'bg-teal-600 text-white border-teal-600 font-bold'
                          : !s.available
                          ? 'opacity-40 line-through'
                          : 'glass-surface text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {s.time}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setReschedulingAppt(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 min-h-[44px]"
                >
                  Keep Current
                </button>
                <motion.button
                  onClick={handleConfirmReschedule}
                  whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                  transition={SPRING.snappy}
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm min-h-[44px]"
                >
                  Confirm Reschedule
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Confirmation Dialog Modal with Spring Physics */}
      <AnimatePresence>
        {cancellingAppt && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setCancellingAppt(null)}
          >
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0 }}
              transition={SPRING.snappy}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-surface rounded-3xl p-5 space-y-4 shadow-2xl text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Cancel Appointment?
                </h3>
                <p className="text-xs text-slate-500">
                  Are you sure you want to cancel your visit with {cancellingAppt.doctorName} on{' '}
                  {cancellingAppt.date} at {cancellingAppt.timeSlot}?
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setCancellingAppt(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 min-h-[44px]"
                >
                  No, Keep It
                </button>
                <motion.button
                  onClick={handleConfirmCancel}
                  whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm min-h-[44px]"
                >
                  Yes, Cancel
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

