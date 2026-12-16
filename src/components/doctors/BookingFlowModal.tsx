import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getAvailableSlots, validateBookingForm, generateIcsCalendarContent } from '../../utils/appointmentUtils';
import {
  X,
  Calendar,
  Video,
  Building,
  User,
  Users,
  CheckCircle2,
  Download,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  SPRING,
  TAP_SCALE,
  sharedAxisStepVariants,
  shakeAnimation,
  shouldReduceMotion,
} from '../../styles/motion';
import { hapticTap, hapticSuccess, hapticError } from '../../utils/haptics';
import { BookingSuccessAnimation } from '../common/BookingSuccessAnimation';

export const BookingFlowModal: React.FC = () => {
  const {
    bookingDoctor,
    setBookingDoctor,
    userProfile,
    bookAppointment,
    setActiveVideoAppointment,
    setActiveTab,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [stepDirection, setStepDirection] = useState<number>(1);

  // Form State
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [patientType, setPatientType] = useState<'self' | 'family'>('self');
  const [patientName, setPatientName] = useState(userProfile.name || '');
  const [patientAge, setPatientAge] = useState(userProfile.age || 28);
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>(
    (userProfile.gender as any) || 'Male'
  );
  const [reason, setReason] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [shouldShake, setShouldShake] = useState(false);
  const [createdAppointment, setCreatedAppointment] = useState<any>(null);

  const reducedMotion = shouldReduceMotion();

  if (!bookingDoctor) return null;

  // Generate next 7 dates for date picker
  const dateOptions = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    return { dateStr, dayName, dayNum, month };
  });

  const slots = getAvailableSlots(selectedDate);

  const handlePatientTypeChange = (type: 'self' | 'family') => {
    hapticTap();
    setPatientType(type);
    if (type === 'self') {
      setPatientName(userProfile.name || 'Self');
      setPatientAge(userProfile.age || 28);
      setPatientGender((userProfile.gender as any) || 'Male');
    } else {
      setPatientName('');
      setPatientAge(30);
    }
  };

  const triggerErrorShake = () => {
    hapticError();
    setShouldShake(true);
    setTimeout(() => setShouldShake(false), 400);
  };

  const handleNextToPatient = () => {
    if (!selectedSlot) {
      setValidationErrors({ slot: 'Please choose an available time slot.' });
      triggerErrorShake();
      return;
    }
    hapticTap();
    setValidationErrors({});
    setStepDirection(1);
    setStep(2);
  };

  const handleNextToReview = () => {
    const validation = validateBookingForm({
      date: selectedDate,
      timeSlot: selectedSlot,
      patientName,
      patientAge,
      reason,
    });

    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      triggerErrorShake();
      return;
    }
    hapticTap();
    setValidationErrors({});
    setStepDirection(1);
    setStep(3);
  };

  const handleStepBack = () => {
    hapticTap();
    setStepDirection(-1);
    setStep((s) => (s - 1) as any);
  };

  const handleConfirmBooking = () => {
    hapticSuccess();
    const appt = bookAppointment({
      doctorId: bookingDoctor.id,
      doctorName: bookingDoctor.name,
      doctorSpecialty: bookingDoctor.specialty,
      doctorFee: bookingDoctor.consultationFee,
      date: selectedDate,
      timeSlot: selectedSlot,
      isOnline,
      patientType,
      patientName,
      patientAge: Number(patientAge),
      patientGender,
      reason,
      clinicAddress: isOnline
        ? 'Online Video Consultation (MediMind Room)'
        : bookingDoctor.clinicAddress,
    });

    setCreatedAppointment(appt);
    setStepDirection(1);
    setStep(4);
  };

  const handleDownloadCalendar = () => {
    if (!createdAppointment) return;
    hapticTap();
    const icsContent = generateIcsCalendarContent(createdAppointment);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `appointment-${createdAppointment.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClose = () => {
    hapticTap();
    setBookingDoctor(null);
    setStep(1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleClose}
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { y: '100%' }}
        animate={reducedMotion ? { opacity: 1 } : { y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
        transition={SPRING.snappy}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.15}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120) {
            handleClose();
          }
        }}
        className="w-full max-w-[480px] sm:max-w-lg glass-surface rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle for mobile */}
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 sm:hidden" />

        {/* Header */}
        <div className="p-4 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between shrink-0">
          <div>
            <h2 id="booking-modal-title" className="text-sm font-bold text-slate-900 dark:text-white">
              {step === 4 ? 'Appointment Confirmed!' : `Book Appointment · Step ${step} of 3`}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {bookingDoctor.name} ({bookingDoctor.specialty})
            </p>
          </div>
          <motion.button
            onClick={handleClose}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-500 min-h-[36px] min-w-[36px]"
            aria-label="Close booking modal"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Content Body with Shared-Axis Step Transitions */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 relative min-h-[300px]">
          <AnimatePresence mode="wait" custom={stepDirection}>
            {/* STEP 1: DATE & TIME SLOT SELECTION */}
            {step === 1 && (
              <motion.div
                key="step-1"
                custom={stepDirection}
                variants={sharedAxisStepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-4"
              >
                {/* Consultation Type Toggle */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Consultation Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      onClick={() => {
                        hapticTap();
                        setIsOnline(true);
                      }}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-colors min-h-[44px] ${
                        isOnline
                          ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 font-semibold shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 glass-surface-subtle'
                      }`}
                    >
                      <Video className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <div className="text-left text-xs">
                        <div>Online Video</div>
                        <div className="text-[10px] opacity-75">Connect via app</div>
                      </div>
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => {
                        hapticTap();
                        setIsOnline(false);
                      }}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-colors min-h-[44px] ${
                        !isOnline
                          ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 font-semibold shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 glass-surface-subtle'
                      }`}
                    >
                      <Building className="w-4 h-4 text-slate-500" />
                      <div className="text-left text-xs">
                        <div>In-Person Clinic</div>
                        <div className="text-[10px] opacity-75">Visit facility</div>
                      </div>
                    </motion.button>
                  </div>
                </div>

                {/* Date Carousel with Edge Fade Mask */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Select Date
                  </label>
                  <div className="scroll-mask-edges flex gap-2 overflow-x-auto pb-1 scrollbar-none snap-x px-1">
                    {dateOptions.map((opt) => {
                      const isSelected = selectedDate === opt.dateStr;
                      return (
                        <motion.button
                          key={opt.dateStr}
                          type="button"
                          onClick={() => {
                            hapticTap();
                            setSelectedDate(opt.dateStr);
                            setSelectedSlot('');
                          }}
                          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                          className={`min-w-[62px] p-2.5 rounded-2xl border flex flex-col items-center justify-center transition-colors snap-start shrink-0 min-h-[64px] ${
                            isSelected
                              ? 'border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/25'
                              : 'glass-surface text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <span className="text-[10px] font-medium opacity-80">{opt.dayName}</span>
                          <span className="text-base font-bold my-0.5">{opt.dayNum}</span>
                          <span className="text-[10px]">{opt.month}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots Grid with Shake Error */}
                <motion.div animate={shouldShake && validationErrors.slot ? shakeAnimation : undefined}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Available Time Slots
                    </label>
                    {validationErrors.slot && (
                      <span className="text-[11px] text-red-500 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{validationErrors.slot}</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {slots.map((s) => {
                      const isSelected = selectedSlot === s.time;
                      return (
                        <motion.button
                          key={s.time}
                          type="button"
                          disabled={!s.available}
                          onClick={() => {
                            hapticTap();
                            setSelectedSlot(s.time);
                            setValidationErrors({});
                          }}
                          whileTap={reducedMotion || !s.available ? undefined : { scale: TAP_SCALE }}
                          className={`py-2.5 px-2 rounded-xl text-xs font-medium border transition-colors min-h-[44px] flex items-center justify-center ${
                            !s.available
                              ? 'bg-slate-100/60 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 line-through cursor-not-allowed'
                              : isSelected
                              ? 'bg-teal-600 text-white border-teal-600 font-bold shadow-sm'
                              : 'glass-surface text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-teal-500'
                          }`}
                        >
                          {s.time}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* STEP 2: PATIENT DETAILS */}
            {step === 2 && (
              <motion.div
                key="step-2"
                custom={stepDirection}
                variants={sharedAxisStepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Who is this consultation for?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      onClick={() => handlePatientTypeChange('self')}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      className={`p-3 rounded-2xl border flex items-center gap-2 transition-colors min-h-[44px] ${
                        patientType === 'self'
                          ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 font-semibold shadow-xs'
                          : 'glass-surface text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <User className="w-4 h-4 text-teal-600" />
                      <span className="text-xs">Myself</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => handlePatientTypeChange('family')}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      className={`p-3 rounded-2xl border flex items-center gap-2 transition-colors min-h-[44px] ${
                        patientType === 'family'
                          ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 font-semibold shadow-xs'
                          : 'glass-surface text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <Users className="w-4 h-4 text-slate-500" />
                      <span className="text-xs">Family Member</span>
                    </motion.button>
                  </div>
                </div>

                {/* Patient Name with Shake */}
                <motion.div animate={shouldShake && validationErrors.patientName ? shakeAnimation : undefined}>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Patient Full Name *
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full h-11 px-3.5 rounded-xl glass-surface text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  {validationErrors.patientName && (
                    <p className="text-[11px] text-red-500 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{validationErrors.patientName}</span>
                    </p>
                  )}
                </motion.div>

                {/* Age and Gender */}
                <div className="grid grid-cols-2 gap-3">
                  <motion.div animate={shouldShake && validationErrors.patientAge ? shakeAnimation : undefined}>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Age (Years) *
                    </label>
                    <input
                      type="number"
                      value={patientAge}
                      onChange={(e) => setPatientAge(Number(e.target.value))}
                      min={0}
                      max={120}
                      className="w-full h-11 px-3.5 rounded-xl glass-surface text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    {validationErrors.patientAge && (
                      <p className="text-[11px] text-red-500 font-semibold mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{validationErrors.patientAge}</span>
                      </p>
                    )}
                  </motion.div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Gender *
                    </label>
                    <select
                      value={patientGender}
                      onChange={(e) => setPatientGender(e.target.value as any)}
                      className="w-full h-11 px-3 rounded-xl glass-surface text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Reason / Symptoms with Shake */}
                <motion.div animate={shouldShake && validationErrors.reason ? shakeAnimation : undefined}>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Reason for visit or symptoms *
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder="e.g. Mild throat pain and fever for 2 days, would like checkup"
                    className="w-full p-3 rounded-xl glass-surface text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                  />
                  {validationErrors.reason && (
                    <p className="text-[11px] text-red-500 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{validationErrors.reason}</span>
                    </p>
                  )}
                </motion.div>
              </motion.div>
            )}

            {/* STEP 3: REVIEW & CONFIRM */}
            {step === 3 && (
              <motion.div
                key="step-3"
                custom={stepDirection}
                variants={sharedAxisStepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-4"
              >
                <div className="p-4 rounded-2xl glass-surface space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-teal-200/40 dark:border-teal-900/40">
                    <span className="text-xs font-bold text-teal-900 dark:text-teal-300">
                      Booking Summary
                    </span>
                    <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                      Fee: ₹{bookingDoctor.consultationFee}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500">Doctor</span>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {bookingDoctor.name}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Specialty</span>
                      <div className="font-semibold text-teal-600 dark:text-teal-400">
                        {bookingDoctor.specialty}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Date & Slot</span>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {selectedDate} at {selectedSlot}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Mode</span>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {isOnline ? 'Online Video Call' : 'In-Person Clinic'}
                      </div>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-teal-100 dark:border-teal-900/40">
                      <span className="text-[10px] text-slate-500">Patient</span>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {patientName} ({patientAge}y, {patientGender})
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        Reason: "{reason}"
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl glass-surface-subtle text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                  <div>✓ Instant confirmation on your phone and MediMind app.</div>
                  <div>✓ Free cancellation or rescheduling up to 2 hours before the slot.</div>
                  <div>✓ Verified medical invoice provided upon completion.</div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: SUCCESS SCREEN */}
            {step === 4 && createdAppointment && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING.bouncy}
                className="text-center space-y-4 py-2"
              >
                <BookingSuccessAnimation />

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Booking Confirmed!
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Your appointment ID is{' '}
                    <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                      {createdAppointment.id}
                    </span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl glass-surface text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Doctor</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {createdAppointment.doctorName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date & Time</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {createdAppointment.date} · {createdAppointment.timeSlot}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Patient</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {createdAppointment.patientName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Type</span>
                    <span className="font-medium text-teal-600 dark:text-teal-400">
                      {createdAppointment.isOnline ? 'Online Video Call' : 'In-Person Clinic Visit'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <motion.button
                    onClick={handleDownloadCalendar}
                    whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                    className="w-full py-2.5 rounded-xl glass-surface hover:brightness-105 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all min-h-[44px]"
                  >
                    <Download className="w-4 h-4 text-teal-600" />
                    <span>Add to Calendar (.ics)</span>
                  </motion.button>

                  {createdAppointment.isOnline && (
                    <motion.button
                      onClick={() => {
                        const appt = createdAppointment;
                        handleClose();
                        setActiveVideoAppointment(appt);
                      }}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all min-h-[44px]"
                    >
                      <Video className="w-4 h-4" />
                      <span>Test Video Room Now</span>
                    </motion.button>
                  )}

                  <button
                    onClick={() => {
                      handleClose();
                      setActiveTab('appointments');
                    }}
                    className="w-full py-2.5 text-xs text-teal-600 dark:text-teal-400 font-semibold hover:underline min-h-[38px]"
                  >
                    View in My Appointments
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Modal Bottom Actions */}
        {step < 4 && (
          <div className="p-4 glass-surface border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between gap-3 shrink-0">
            {step > 1 ? (
              <motion.button
                type="button"
                onClick={handleStepBack}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 min-h-[44px]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </motion.button>
            ) : (
              <div />
            )}

            {step === 1 && (
              <motion.button
                type="button"
                onClick={handleNextToPatient}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                transition={SPRING.snappy}
                className="py-2.5 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-teal-600/25 min-h-[44px]"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            )}

            {step === 2 && (
              <motion.button
                type="button"
                onClick={handleNextToReview}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                transition={SPRING.snappy}
                className="py-2.5 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-teal-600/25 min-h-[44px]"
              >
                <span>Review Details</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            )}

            {step === 3 && (
              <motion.button
                type="button"
                onClick={handleConfirmBooking}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                transition={SPRING.bouncy}
                className="py-2.5 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-teal-600/30 min-h-[44px]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Confirm & Book</span>
              </motion.button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

