import { Medicine } from '../types';

export interface DayAdherence {
  dayName: string; // 'Mon', 'Tue', etc.
  dateStr: string; // 'YYYY-MM-DD'
  totalScheduled: number;
  takenCount: number;
  percentage: number;
  hasLogs: boolean;
}

export function getWeekDays(referenceDate: Date = new Date()): { dayName: string; dateStr: string }[] {
  const result: { dayName: string; dateStr: string }[] = [];
  const current = new Date(referenceDate);
  
  // Calculate Monday of current week (assuming Monday as start of week)
  const day = current.getDay();
  const diff = current.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(current.setDate(diff));

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const dayOfMonth = String(d.getDate()).padStart(2, '0');
    result.push({
      dayName: dayNames[i],
      dateStr: `${year}-${month}-${dayOfMonth}`,
    });
  }

  return result;
}

export function calculateWeeklyAdherence(
  medicines: Medicine[],
  referenceDate: Date = new Date()
): {
  days: DayAdherence[];
  hasAnyLogs: boolean;
  weeklyAverage: number;
} {
  const weekDays = getWeekDays(referenceDate);
  let totalScheduledAllWeek = 0;
  let totalTakenAllWeek = 0;
  let hasAnyLogs = false;

  const days: DayAdherence[] = weekDays.map(({ dayName, dateStr }) => {
    // Check scheduled medicines for this day
    const scheduled = medicines.filter(
      (m) => !m.days || m.days.length === 0 || m.days.includes(dayName)
    );

    let takenCount = 0;
    let dayHasLogs = false;

    for (const med of scheduled) {
      if (med.logs && typeof med.logs[dateStr] === 'boolean') {
        dayHasLogs = true;
        hasAnyLogs = true;
        if (med.logs[dateStr]) {
          takenCount++;
        }
      }
    }

    const totalScheduled = scheduled.length;
    const percentage = totalScheduled > 0 ? Math.round((takenCount / totalScheduled) * 100) : 0;

    totalScheduledAllWeek += totalScheduled;
    totalTakenAllWeek += takenCount;

    return {
      dayName,
      dateStr,
      totalScheduled,
      takenCount,
      percentage,
      hasLogs: dayHasLogs,
    };
  });

  const weeklyAverage =
    totalScheduledAllWeek > 0
      ? Math.round((totalTakenAllWeek / totalScheduledAllWeek) * 100)
      : 0;

  return {
    days,
    hasAnyLogs,
    weeklyAverage,
  };
}
