import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { filterDoctors } from '../../utils/appointmentUtils';
import { SpecialtyType } from '../../types';
import {
  Search,
  SlidersHorizontal,
  Star,
  Calendar,
  RotateCcw,
  X,
  ChevronDown,
  ChevronUp,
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
import { hapticTap } from '../../utils/haptics';

export const DoctorsView: React.FC = () => {
  const {
    doctors,
    selectedSpecialtyFilter,
    setSelectedSpecialtyFilter,
    setBookingDoctor,
    setSelectedDoctorDetail,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [availableTodayOnly, setAvailableTodayOnly] = useState(false);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [maxFee, setMaxFee] = useState<number>(1500);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [expandedBioId, setExpandedBioId] = useState<string | null>(null);

  const reducedMotion = shouldReduceMotion();

  const specialtiesList: Array<SpecialtyType | 'All'> = [
    'All',
    'General Physician',
    'Cardiologist',
    'Dermatologist',
    'Pediatrician',
    'Gynecologist',
    'Orthopedic',
    'ENT',
    'Psychiatrist',
  ];

  const languagesList = ['All', 'English', 'Hindi', 'Marathi', 'Tamil', 'Telugu', 'Bengali', 'Malayalam', 'Punjabi'];

  const filteredDoctors = filterDoctors(doctors, {
    searchQuery,
    specialty: selectedSpecialtyFilter,
    availableTodayOnly,
    onlineOnly,
    maxFee,
    minRating,
    language: selectedLanguage,
  });

  const resetFilters = () => {
    hapticTap();
    setSearchQuery('');
    setSelectedSpecialtyFilter('All');
    setAvailableTodayOnly(false);
    setOnlineOnly(false);
    setMaxFee(1500);
    setMinRating(0);
    setSelectedLanguage('All');
  };

  const hasActiveFilters =
    selectedSpecialtyFilter !== 'All' ||
    availableTodayOnly ||
    onlineOnly ||
    maxFee < 1500 ||
    minRating > 0 ||
    selectedLanguage !== 'All' ||
    searchQuery.trim().length > 0;

  const toggleBio = (id: string) => {
    hapticTap();
    setExpandedBioId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-4 pb-24 pt-1 max-w-full">
      {/* Header & Search */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Find & Book Doctors
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Consult verified healthcare specialists online or at clinic
          </p>
        </div>

        {/* Search input + Filter toggle button */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor, hospital, or symptoms..."
              className="w-full h-11 pl-10 pr-12 rounded-2xl glass-surface text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-xs text-slate-400 hover:text-slate-600 min-h-[32px] min-w-[32px] flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <motion.button
            onClick={() => {
              hapticTap();
              setShowFilterDrawer(true);
            }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.snappy}
            className={`h-11 px-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-1.5 transition-all min-h-[44px] min-w-[44px] justify-center ${
              hasActiveFilters
                ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                : 'glass-surface text-slate-700 dark:text-slate-300'
            }`}
            aria-label="Filter options"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-teal-600" />
            )}
          </motion.button>
        </div>

        {/* Specialty Filter Chips Carousel with Edge Fade Mask */}
        <div className="scroll-mask-edges flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x px-1">
          {specialtiesList.map((spec) => {
            const isSelected = selectedSpecialtyFilter === spec;
            return (
              <motion.button
                key={spec}
                onClick={() => {
                  hapticTap();
                  setSelectedSpecialtyFilter(spec);
                }}
                whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                transition={SPRING.snappy}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border min-h-[38px] snap-start shrink-0 ${
                  isSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : 'glass-surface text-slate-600 dark:text-slate-400 border-slate-200/90 dark:border-slate-800'
                }`}
              >
                {spec}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Results Count & Active Reset */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong>{filteredDoctors.length}</strong> verified doctors
        </span>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 min-h-[36px]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Doctors List with Staggered Entrance */}
      {filteredDoctors.length === 0 ? (
        <GlassCard className="text-center py-12 p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            No doctors found matching your criteria
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your specialty, rating, fee slider, or clearing the search keyword.
          </p>
          <motion.button
            onClick={resetFilters}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className="py-2.5 px-4 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors min-h-[44px]"
          >
            Clear All Filters
          </motion.button>
        </GlassCard>
      ) : (
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {filteredDoctors.map((doc) => {
            const isExpanded = expandedBioId === doc.id;

            return (
              <motion.div key={doc.id} variants={fadeUpItemVariants}>
                <GlassCard layoutId={`doctor-card-${doc.id}`} className="p-4 sm:p-5 hover:border-teal-400 dark:hover:border-teal-700 transition-colors">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    {/* Doctor Info */}
                    <div className="flex items-start gap-3.5 flex-1">
                      {/* Avatar Badge */}
                      <div
                        className={`w-14 h-14 rounded-2xl ${doc.avatarBg} text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0`}
                      >
                        {doc.name
                          .replace('Dr. ', '')
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>

                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {doc.name}
                          </h3>
                          {doc.availableToday && (
                            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                              Available Today
                            </span>
                          )}
                        </div>

                        <div className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                          {doc.specialty} · {doc.experienceYears}+ years exp
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {doc.qualifications}
                        </p>

                        {/* Rating & Fee & Languages */}
                        <div className="flex items-center gap-2.5 pt-1 text-xs text-slate-600 dark:text-slate-400 flex-wrap">
                          <div className="flex items-center gap-1 text-amber-500 font-bold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{doc.rating}</span>
                            <span className="text-[11px] font-normal text-slate-400">
                              ({doc.reviewCount})
                            </span>
                          </div>
                          <span>·</span>
                          <div className="font-bold text-slate-900 dark:text-white">
                            ₹{doc.consultationFee}
                          </div>
                          <span>·</span>
                          <div className="text-[11px] truncate max-w-[140px]">
                            {doc.languages.join(', ')}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-[10px] text-slate-400">Next Slot</div>
                        <div className="text-xs font-bold text-teal-700 dark:text-teal-300">
                          {doc.nextSlotTime}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <motion.button
                          onClick={() => toggleBio(doc.id)}
                          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                          className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors min-h-[44px] flex items-center gap-1"
                        >
                          <span>About</span>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </motion.button>
                        <motion.button
                          onClick={() => {
                            hapticTap();
                            setBookingDoctor(doc);
                          }}
                          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                          transition={SPRING.snappy}
                          className="py-2 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm shadow-teal-600/25 transition-all min-h-[44px] flex items-center gap-1.5"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Book</span>
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Expand/Collapse Doctor Bio & Reviews */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={SPRING.snappy}
                        className="overflow-hidden pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs"
                      >
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {doc.about}
                        </p>
                        <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                          <span>Clinic: {doc.clinicAddress}</span>
                          <button
                            onClick={() => {
                              hapticTap();
                              setSelectedDoctorDetail(doc);
                            }}
                            className="text-teal-600 dark:text-teal-400 font-medium hover:underline"
                          >
                            Full Profile & Reviews →
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Spring Bottom Sheet for Filters with Drag-to-Dismiss */}
      <AnimatePresence>
        {showFilterDrawer && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="filters-sheet-title"
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowFilterDrawer(false)}
          >
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { y: '100%' }}
              animate={reducedMotion ? { opacity: 1 } : { y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
              transition={SPRING.snappy}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.y > 100) {
                  setShowFilterDrawer(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[480px] sm:max-w-lg glass-surface rounded-t-3xl shadow-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto"
            >
              {/* Drag Handle Bar */}
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />

              <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-slate-800/60">
                <h2 id="filters-sheet-title" className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Filter Doctors
                </h2>
                <button
                  onClick={resetFilters}
                  className="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 min-h-[36px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset all</span>
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Toggles */}
                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Availability & Format
                  </span>
                  <label className="flex items-center gap-2 cursor-pointer min-h-[40px]">
                    <input
                      type="checkbox"
                      checked={availableTodayOnly}
                      onChange={(e) => setAvailableTodayOnly(e.target.checked)}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span>Available Today Only</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer min-h-[40px]">
                    <input
                      type="checkbox"
                      checked={onlineOnly}
                      onChange={(e) => setOnlineOnly(e.target.checked)}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span>Online Video Consultation</span>
                  </label>
                </div>

                {/* Language Selector */}
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Language Spoken
                  </span>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full p-2.5 rounded-xl glass-surface text-xs text-slate-900 dark:text-white"
                  >
                    {languagesList.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Minimum Rating */}
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Minimum Rating
                  </span>
                  <select
                    value={minRating}
                    onChange={(e) => setMinRating(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl glass-surface text-xs text-slate-900 dark:text-white"
                  >
                    <option value={0}>Any rating</option>
                    <option value={4.5}>4.5★ and above</option>
                    <option value={4.8}>4.8★ and above</option>
                  </select>
                </div>

                {/* Max Fee Slider */}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Max Fee
                    </span>
                    <span className="font-bold text-teal-600">₹{maxFee}</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={1500}
                    step={100}
                    value={maxFee}
                    onChange={(e) => setMaxFee(Number(e.target.value))}
                    className="w-full accent-teal-600 h-2"
                  />
                </div>
              </div>

              {/* Apply Button */}
              <div className="pt-2">
                <motion.button
                  onClick={() => {
                    hapticTap();
                    setShowFilterDrawer(false);
                  }}
                  whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                  transition={SPRING.snappy}
                  className="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-md shadow-teal-600/25 min-h-[44px]"
                >
                  Apply Filters ({filteredDoctors.length} Doctors)
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

