import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Star,
  MapPin,
  Languages,
  Calendar,
  CheckCircle,
  Video,
  Award,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { hapticTap } from '../../utils/haptics';
import { motion, AnimatePresence } from 'motion/react';
import { SPRING, shouldReduceMotion } from '../../styles/motion';

export const DoctorDetailModal: React.FC = () => {
  const { selectedDoctorDetail, setSelectedDoctorDetail, setBookingDoctor } = useApp();
  const reducedMotion = shouldReduceMotion();

  if (!selectedDoctorDetail) return null;

  const doc = selectedDoctorDetail;

  const handleStartBooking = () => {
    hapticTap();
    const doctorToBook = doc;
    setSelectedDoctorDetail(null);
    setBookingDoctor(doctorToBook);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={() => setSelectedDoctorDetail(null)}
    >
      <motion.div
        layoutId={reducedMotion ? undefined : `doctor-card-${doc.id}`}
        transition={SPRING.snappy}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Doctor Profile
          </span>
          <button
            onClick={() => setSelectedDoctorDetail(null)}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-500"
            aria-label="Close doctor details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Main Info */}
          <div className="flex items-start gap-4">
            <div
              className={`w-16 h-16 rounded-2xl ${doc.avatarBg} text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0`}
            >
              {doc.name
                .replace('Dr. ', '')
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <h2 id="doctor-detail-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  {doc.name}
                </h2>
                <ShieldCheck className="w-4 h-4 text-teal-500 shrink-0" />
              </div>
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {doc.specialty}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                {doc.qualifications}
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-center">
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Experience</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {doc.experienceYears}+ yrs
              </div>
            </div>
            <div className="border-x border-slate-200 dark:border-slate-700">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Rating</div>
              <div className="text-sm font-bold text-amber-500 flex items-center justify-center gap-0.5 mt-0.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{doc.rating}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Fee</div>
              <div className="text-sm font-bold text-teal-600 dark:text-teal-400 mt-0.5">
                ₹{doc.consultationFee}
              </div>
            </div>
          </div>

          {/* About Doctor */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              About Doctor
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {doc.about}
            </p>
          </div>

          {/* Languages & Consultation Options */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <Languages className="w-4 h-4 text-teal-600 shrink-0" />
              <span>Languages spoken: <strong>{doc.languages.join(', ')}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Clinic: {doc.clinicAddress}</span>
            </div>
            {doc.isOnlineAvailable && (
              <div className="flex items-center gap-2 text-xs text-teal-600 dark:text-teal-400 font-medium">
                <Video className="w-4 h-4 shrink-0" />
                <span>Online Video Consultation available</span>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Patient Reviews ({doc.reviewCount})
              </h3>
            </div>

            <div className="space-y-2">
              {doc.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {rev.patientName}
                    </span>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <div className="flex text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                      <span>· {rev.date}</span>
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Booking CTA */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="text-[10px] text-slate-500">Consultation Fee</div>
            <div className="text-base font-bold text-slate-900 dark:text-white">
              ₹{doc.consultationFee}
            </div>
          </div>
          <button
            onClick={handleStartBooking}
            className="flex-1 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md shadow-teal-600/25 transition-all min-h-[44px]"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
