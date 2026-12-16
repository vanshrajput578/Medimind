import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { Appointment } from '../../types';
import { formatAppointmentDate } from '../../utils/appointmentUtils';
import { GlassCard } from '../common/GlassCard';
import { Video, MapPin, Download, Calendar, XCircle, RotateCcw } from 'lucide-react';
import { TAP_SCALE, shouldReduceMotion } from '../../styles/motion';
import { hapticTap } from '../../utils/haptics';

interface SwipeableAppointmentCardProps {
  appt: Appointment;
  onDownloadCalendar: (appt: Appointment) => void;
  onReschedule: (appt: Appointment) => void;
  onCancel: (appt: Appointment) => void;
  onJoinVideo?: (appt: Appointment) => void;
  onBookAgain?: (appt: Appointment) => void;
}

export const SwipeableAppointmentCard: React.FC<SwipeableAppointmentCardProps> = ({
  appt,
  onDownloadCalendar,
  onReschedule,
  onCancel,
  onJoinVideo,
  onBookAgain,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const x = useMotionValue(0);
  const reducedMotion = shouldReduceMotion();

  const isUpcoming = appt.status === 'upcoming';
  const isCancelled = appt.status === 'cancelled';

  // Action buttons opacity based on drag position
  const actionsOpacity = useTransform(x, [-140, -40, 0], [1, 0.5, 0]);

  return (
    <div className="relative overflow-hidden rounded-3xl select-none touch-pan-y">
      {/* Revealed Action Buttons Underneath (Swipe left reveals Reschedule & Cancel) */}
      {isUpcoming && (
        <motion.div
          style={{ opacity: actionsOpacity }}
          className={`absolute inset-y-0 right-0 flex items-stretch z-0 pr-1 pl-4 ${
            isOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="flex items-center gap-1.5 my-auto">
            <button
              onClick={() => {
                hapticTap();
                onReschedule(appt);
              }}
              className="h-12 px-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex flex-col items-center justify-center gap-1 shadow-md transition-colors min-h-[44px]"
              aria-label={`Reschedule appointment with ${appt.doctorName}`}
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-[10px]">Reschedule</span>
            </button>

            <button
              onClick={() => {
                hapticTap();
                onCancel(appt);
              }}
              className="h-12 px-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex flex-col items-center justify-center gap-1 shadow-md transition-colors min-h-[44px]"
              aria-label={`Cancel appointment with ${appt.doctorName}`}
            >
              <XCircle className="w-4 h-4" />
              <span className="text-[10px]">Cancel</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Draggable Front Card */}
      <motion.div
        drag={isUpcoming && !reducedMotion ? 'x' : false}
        dragConstraints={{ left: -140, right: 0 }}
        dragElastic={0.08}
        style={{ x }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) {
            setIsOpen(true);
          } else {
            setIsOpen(false);
          }
        }}
        animate={{ x: isOpen ? -140 : 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="relative z-10"
      >
        <GlassCard className="p-5 space-y-4">
          {/* Header row: Status and Booking ID */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isUpcoming ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Confirmed</span>
                </span>
              ) : isCancelled ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancelled</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <span>Completed</span>
                </span>
              )}

              <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                ID: {appt.id}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                ₹{appt.doctorFee}
              </span>
              {isUpcoming && (
                <span className="text-[10px] text-slate-400 hidden sm:inline">
                  (Swipe left to manage)
                </span>
              )}
            </div>
          </div>

          {/* Doctor and Date Details */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {appt.doctorName}
              </h3>
              <div className="text-xs font-medium text-teal-600 dark:text-teal-400">
                {appt.doctorSpecialty}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                {appt.isOnline ? (
                  <>
                    <Video className="w-3.5 h-3.5 text-teal-600" />
                    <span>Online Video Consultation</span>
                  </>
                ) : (
                  <>
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate max-w-xs">{appt.clinicAddress}</span>
                  </>
                )}
              </div>
            </div>

            {/* Date badge */}
            <div className="p-3 rounded-2xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800 text-center shrink-0">
              <div className="text-xs font-bold text-teal-800 dark:text-teal-300">
                {formatAppointmentDate(appt.date)}
              </div>
              <div className="text-[11px] text-teal-600 dark:text-teal-400 font-medium">
                {appt.timeSlot}
              </div>
            </div>
          </div>

          {/* Patient and Reason info */}
          <div className="p-3 rounded-xl glass-surface-subtle text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <div>
              <strong>Patient:</strong> {appt.patientName} ({appt.patientAge}y, {appt.patientGender})
            </div>
            <div>
              <strong>Reason:</strong> {appt.reason}
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between gap-2 flex-wrap">
            {isUpcoming ? (
              <>
                <div className="flex items-center gap-2">
                  <motion.button
                    onClick={() => onDownloadCalendar(appt)}
                    whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1 min-h-[44px]"
                    title="Add to Calendar (.ics)"
                  >
                    <Download className="w-3.5 h-3.5 text-teal-600" />
                    <span className="hidden sm:inline">Add to Calendar</span>
                  </motion.button>

                  <motion.button
                    onClick={() => onReschedule(appt)}
                    whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                    className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium min-h-[44px]"
                  >
                    Reschedule
                  </motion.button>

                  <motion.button
                    onClick={() => onCancel(appt)}
                    whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                    className="py-2 px-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 text-xs font-medium min-h-[44px]"
                  >
                    Cancel
                  </motion.button>
                </div>

                {appt.isOnline && onJoinVideo && (
                  <motion.button
                    onClick={() => onJoinVideo(appt)}
                    whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                    className="py-2 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-teal-600/25 min-h-[44px]"
                  >
                    <Video className="w-4 h-4" />
                    <span>Join Video Call</span>
                  </motion.button>
                )}
              </>
            ) : (
              <div className="w-full flex items-center justify-between">
                <button
                  onClick={() => onDownloadCalendar(appt)}
                  className="text-xs text-slate-500 hover:text-teal-600 flex items-center gap-1 min-h-[38px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Summary</span>
                </button>

                {onBookAgain && (
                  <motion.button
                    onClick={() => onBookAgain(appt)}
                    whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                    className="py-2 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[44px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Book Again</span>
                  </motion.button>
                )}
              </div>
            )}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
