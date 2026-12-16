import test from 'node:test';
import assert from 'node:assert/strict';
import { detectRedFlag } from './redFlagDetector';
import { filterDoctors, validateBookingForm } from './appointmentUtils';
import { calculateAdherence, toggleMedicineStatus, isMedicineScheduledForDay } from './medicineUtils';
import { Doctor, Medicine } from '../types';

test('detectRedFlag catches emergency chest pain in English', () => {
  const result = detectRedFlag('I have crushing chest pain and feel dizzy');
  assert.equal(result.isRedFlag, true);
  assert.equal(result.category, 'cardiac');
});

test('detectRedFlag catches emergency chest pain in Hinglish', () => {
  const result = detectRedFlag('Mujhe 1 ghante se chhati me dard ho raha hai');
  assert.equal(result.isRedFlag, true);
  assert.equal(result.category, 'cardiac');
});

test('detectRedFlag catches severe breathing trouble', () => {
  const result = detectRedFlag('Patient cannot breathe and has severe shortness of breath');
  assert.equal(result.isRedFlag, true);
  assert.equal(result.category, 'respiratory');
});

test('detectRedFlag allows routine non-emergency symptoms', () => {
  const result = detectRedFlag('I have a mild runny nose and slight fever since yesterday');
  assert.equal(result.isRedFlag, false);
});

test('validateBookingForm verifies required fields correctly', () => {
  const invalid = validateBookingForm({
    date: '',
    timeSlot: '',
    patientName: '',
    patientAge: -5,
    reason: '',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.date);
  assert.ok(invalid.errors.patientName);

  const valid = validateBookingForm({
    date: '2026-10-25',
    timeSlot: '10:00 AM',
    patientName: 'Rahul Sharma',
    patientAge: 32,
    reason: 'Mild fever and dry cough',
  });
  assert.equal(valid.isValid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('filterDoctors correctly filters by specialty and rating', () => {
  const mockDocs: Doctor[] = [
    {
      id: 'doc-1',
      name: 'Dr. Rajesh Sharma',
      gender: 'male',
      specialty: 'General Physician',
      qualifications: 'MBBS, MD',
      experienceYears: 14,
      rating: 4.8,
      reviewCount: 120,
      consultationFee: 600,
      languages: ['English', 'Hindi'],
      availableToday: true,
      isOnlineAvailable: true,
      nextSlotTime: '10:30 AM',
      clinicAddress: 'Connaught Place, New Delhi',
      about: 'Experienced physician',
      avatarBg: 'bg-teal-500',
      reviews: [],
    },
    {
      id: 'doc-2',
      name: 'Dr. Ananya Kapoor',
      gender: 'female',
      specialty: 'Dermatologist',
      qualifications: 'MBBS, MD',
      experienceYears: 10,
      rating: 4.9,
      reviewCount: 95,
      consultationFee: 800,
      languages: ['English', 'Hindi'],
      availableToday: false,
      isOnlineAvailable: true,
      nextSlotTime: 'Tomorrow 11:00 AM',
      clinicAddress: 'Bandra West, Mumbai',
      about: 'Skin specialist',
      avatarBg: 'bg-emerald-500',
      reviews: [],
    },
  ];

  // Specialty filter
  const derms = filterDoctors(mockDocs, {
    searchQuery: '',
    specialty: 'Dermatologist',
    availableTodayOnly: false,
    onlineOnly: false,
    maxFee: 0,
    minRating: 0,
    language: 'All',
  });
  assert.equal(derms.length, 1);
  assert.equal(derms[0].id, 'doc-2');

  // Available today filter
  const todayOnly = filterDoctors(mockDocs, {
    searchQuery: '',
    specialty: 'All',
    availableTodayOnly: true,
    onlineOnly: false,
    maxFee: 0,
    minRating: 0,
    language: 'All',
  });
  assert.equal(todayOnly.length, 1);
  assert.equal(todayOnly[0].id, 'doc-1');
});

test('calculateAdherence and toggleMedicineStatus calculate adherence percentage accurately', () => {
  const sampleMed: Medicine = {
    id: 'med-1',
    name: 'Metformin',
    dosage: '500 mg',
    timingCategory: 'morning',
    time: '08:00 AM',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    instructions: 'after_food',
    logs: {},
    reminderEnabled: true,
  };

  const dayAbbr = 'Mon';
  const dateStr = '2026-10-23';

  assert.equal(isMedicineScheduledForDay(sampleMed, dayAbbr), true);

  const initialAdherence = calculateAdherence([sampleMed], dateStr, dayAbbr);
  assert.equal(initialAdherence.total, 1);
  assert.equal(initialAdherence.taken, 0);
  assert.equal(initialAdherence.percentage, 0);

  const updatedMed = toggleMedicineStatus(sampleMed, dateStr);
  assert.equal(updatedMed.logs[dateStr], true);

  const updatedAdherence = calculateAdherence([updatedMed], dateStr, dayAbbr);
  assert.equal(updatedAdherence.taken, 1);
  assert.equal(updatedAdherence.percentage, 100);
});
