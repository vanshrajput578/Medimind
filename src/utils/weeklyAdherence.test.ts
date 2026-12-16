import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateWeeklyAdherence, getWeekDays } from './weeklyAdherenceUtils';
import { Medicine } from '../types';

test('getWeekDays returns 7 days starting from Monday', () => {
  const days = getWeekDays(new Date('2026-10-23T10:00:00Z')); // Friday
  assert.equal(days.length, 7);
  assert.equal(days[0].dayName, 'Mon');
  assert.equal(days[6].dayName, 'Sun');
  assert.equal(days[4].dayName, 'Fri');
  assert.equal(days[4].dateStr, '2026-10-23');
});

test('calculateWeeklyAdherence detects empty logs when no medicines were logged', () => {
  const emptyMeds: Medicine[] = [
    {
      id: 'm1',
      name: 'Vitamin D',
      dosage: '1000 IU',
      timingCategory: 'morning',
      time: '09:00 AM',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      instructions: 'with_food',
      logs: {},
      reminderEnabled: true,
    },
  ];

  const result = calculateWeeklyAdherence(emptyMeds, new Date('2026-10-23T10:00:00Z'));
  assert.equal(result.hasAnyLogs, false);
  assert.equal(result.days.length, 7);
  assert.equal(result.days.every((d) => d.takenCount === 0), true);
});

test('calculateWeeklyAdherence accurately calculates adherence from real logs', () => {
  const meds: Medicine[] = [
    {
      id: 'm1',
      name: 'Metformin',
      dosage: '500 mg',
      timingCategory: 'morning',
      time: '08:00 AM',
      days: ['Mon', 'Wed', 'Fri'],
      instructions: 'after_food',
      logs: {
        '2026-10-19': true, // Mon: taken
        '2026-10-21': false, // Wed: missed
        '2026-10-23': true, // Fri: taken
      },
      reminderEnabled: true,
    },
  ];

  const result = calculateWeeklyAdherence(meds, new Date('2026-10-23T10:00:00Z'));
  assert.equal(result.hasAnyLogs, true);

  // Check Monday
  const monday = result.days.find((d) => d.dayName === 'Mon')!;
  assert.equal(monday.totalScheduled, 1);
  assert.equal(monday.takenCount, 1);
  assert.equal(monday.percentage, 100);

  // Check Wednesday
  const wednesday = result.days.find((d) => d.dayName === 'Wed')!;
  assert.equal(wednesday.totalScheduled, 1);
  assert.equal(wednesday.takenCount, 0);
  assert.equal(wednesday.percentage, 0);

  // Check Friday
  const friday = result.days.find((d) => d.dayName === 'Fri')!;
  assert.equal(friday.totalScheduled, 1);
  assert.equal(friday.takenCount, 1);
  assert.equal(friday.percentage, 100);

  // Check Tuesday (not scheduled)
  const tuesday = result.days.find((d) => d.dayName === 'Tue')!;
  assert.equal(tuesday.totalScheduled, 0);
  assert.equal(tuesday.takenCount, 0);
});
