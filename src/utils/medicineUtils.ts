import { Medicine } from '../types';

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayOfWeekAbbr(date: Date = new Date()): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[date.getDay()];
}

export function isMedicineScheduledForDay(
  medicine: Medicine,
  dayAbbr: string
): boolean {
  if (!medicine.days || medicine.days.length === 0) return true;
  return medicine.days.includes(dayAbbr);
}

export function calculateAdherence(
  medicines: Medicine[],
  dateStr: string = getTodayDateString(),
  dayAbbr: string = getDayOfWeekAbbr()
): {
  total: number;
  taken: number;
  percentage: number;
} {
  const scheduledToday = medicines.filter((m) =>
    isMedicineScheduledForDay(m, dayAbbr)
  );

  if (scheduledToday.length === 0) {
    return { total: 0, taken: 0, percentage: 100 };
  }

  const taken = scheduledToday.filter((m) => m.logs?.[dateStr] === true).length;
  const percentage = Math.round((taken / scheduledToday.length) * 100);

  return {
    total: scheduledToday.length,
    taken,
    percentage,
  };
}

export function toggleMedicineStatus(
  medicine: Medicine,
  dateStr: string = getTodayDateString()
): Medicine {
  const currentStatus = !!medicine.logs?.[dateStr];
  return {
    ...medicine,
    logs: {
      ...(medicine.logs || {}),
      [dateStr]: !currentStatus,
    },
  };
}

export function groupMedicinesByTiming(
  medicines: Medicine[],
  dayAbbr: string = getDayOfWeekAbbr()
): Record<Medicine['timingCategory'], Medicine[]> {
  const result: Record<Medicine['timingCategory'], Medicine[]> = {
    morning: [],
    afternoon: [],
    evening: [],
    night: [],
  };

  const scheduled = medicines.filter((m) => isMedicineScheduledForDay(m, dayAbbr));

  for (const med of scheduled) {
    const category = med.timingCategory || 'morning';
    if (result[category]) {
      result[category].push(med);
    } else {
      result.morning.push(med);
    }
  }

  return result;
}
