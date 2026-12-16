import React from 'react';
import { motion } from 'motion/react';
import { Medicine } from '../../types';
import { calculateWeeklyAdherence } from '../../utils/weeklyAdherenceUtils';
import { shouldReduceMotion } from '../../styles/motion';
import { Calendar } from 'lucide-react';

interface WeeklyAdherenceChartProps {
  medicines: Medicine[];
  className?: string;
}

export const WeeklyAdherenceChart: React.FC<WeeklyAdherenceChartProps> = ({
  medicines,
  className = '',
}) => {
  const reducedMotion = shouldReduceMotion();
  const { days, hasAnyLogs, weeklyAverage } = calculateWeeklyAdherence(medicines);

  return (
    <div className={`p-4 rounded-2xl glass-surface-subtle space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
            Weekly Adherence (Real Logs)
          </h4>
          <p className="text-[10px] text-slate-500">
            {hasAnyLogs
              ? `Overall completion: ${weeklyAverage}% this week`
              : 'No medication doses recorded this week yet'}
          </p>
        </div>
        {hasAnyLogs && (
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
            {weeklyAverage}%
          </span>
        )}
      </div>

      {!hasAnyLogs ? (
        <div className="py-4 text-center space-y-1">
          <Calendar className="w-5 h-5 text-slate-400 mx-auto" />
          <div className="text-[11px] font-medium text-slate-500">
            No medication logged yet this week
          </div>
          <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
            Check off your medicines in the tracker above to view your real weekly compliance.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5 pt-2 items-end h-28">
          {days.map((day) => {
            const barHeightPercentage = day.totalScheduled > 0 ? day.percentage : 0;
            const isZero = barHeightPercentage === 0;

            return (
              <div
                key={day.dateStr}
                className="flex flex-col items-center justify-end h-full group relative"
              >
                {/* Tooltip on hover/touch */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 px-2 py-1 rounded-lg bg-slate-900 text-white text-[9px] whitespace-nowrap pointer-events-none z-20 shadow-md">
                  {day.dayName}: {day.takenCount}/{day.totalScheduled} ({day.percentage}%)
                </div>

                {/* Bar Track */}
                <div className="w-full max-w-[28px] bg-slate-200/60 dark:bg-slate-700/50 rounded-xl h-20 flex items-end p-0.5 overflow-hidden">
                  <motion.div
                    initial={reducedMotion ? { height: `${barHeightPercentage}%` } : { height: 0 }}
                    animate={{ height: `${barHeightPercentage}%` }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                    className={`w-full rounded-lg transition-colors ${
                      isZero
                        ? 'bg-transparent'
                        : day.percentage === 100
                        ? 'bg-emerald-500'
                        : 'bg-teal-500'
                    }`}
                  />
                </div>

                {/* Day Label */}
                <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 mt-1">
                  {day.dayName}
                </div>
                <div className="text-[9px] text-slate-400">
                  {day.takenCount}/{day.totalScheduled}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
