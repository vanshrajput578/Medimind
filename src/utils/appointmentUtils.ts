import { Appointment, Doctor, DoctorFilterState, SpecialtyType } from '../types';

export const STANDARD_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:30 PM',
  '04:30 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
];

export function getAvailableSlots(
  dateStr: string,
  bookedSlots: string[] = []
): Array<{ time: string; available: boolean }> {
  // Deterministic mock seed based on dateStr to simulate real booked slots
  const bookedSet = new Set(bookedSlots);
  
  return STANDARD_SLOTS.map((time, idx) => {
    // If explicitly booked
    if (bookedSet.has(time)) {
      return { time, available: false };
    }
    // Simulate some realistic booked slots for dates (e.g. slot 2 and slot 7 taken)
    const charCode = (dateStr.charCodeAt(dateStr.length - 1) + idx) % 5 === 0;
    return {
      time,
      available: !charCode,
    };
  });
}

export function formatAppointmentDate(dateStr: string): string {
  try {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    if (dateStr === todayStr) {
      return 'Today';
    }
    if (dateStr === tomorrowStr) {
      return 'Tomorrow';
    }

    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function filterDoctors(
  doctors: Doctor[],
  filters: DoctorFilterState
): Doctor[] {
  return doctors.filter((doc) => {
    // Specialty filter
    if (filters.specialty !== 'All' && doc.specialty !== filters.specialty) {
      return false;
    }

    // Available today
    if (filters.availableTodayOnly && !doc.availableToday) {
      return false;
    }

    // Online consultation
    if (filters.onlineOnly && !doc.isOnlineAvailable) {
      return false;
    }

    // Consultation fee
    if (filters.maxFee > 0 && doc.consultationFee > filters.maxFee) {
      return false;
    }

    // Rating
    if (filters.minRating > 0 && doc.rating < filters.minRating) {
      return false;
    }

    // Language
    if (filters.language && filters.language !== 'All') {
      const hasLang = doc.languages.some(
        (l) => l.toLowerCase() === filters.language.toLowerCase()
      );
      if (!hasLang) return false;
    }

    // Search query (doctor name, specialty, qualifications, clinic address)
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchName = doc.name.toLowerCase().includes(q);
      const matchSpec = doc.specialty.toLowerCase().includes(q);
      const matchQual = doc.qualifications.toLowerCase().includes(q);
      const matchClinic = doc.clinicAddress.toLowerCase().includes(q);
      if (!matchName && !matchSpec && !matchQual && !matchClinic) {
        return false;
      }
    }

    return true;
  });
}

export function validateBookingForm(data: {
  date: string;
  timeSlot: string;
  patientName: string;
  patientAge: number;
  reason: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.date) {
    errors.date = 'Please select a date.';
  }
  if (!data.timeSlot) {
    errors.timeSlot = 'Please select a time slot.';
  }
  if (!data.patientName || data.patientName.trim().length < 2) {
    errors.patientName = 'Patient name must be at least 2 characters.';
  }
  if (!data.patientAge || data.patientAge < 0 || data.patientAge > 120) {
    errors.patientAge = 'Please enter a valid age between 0 and 120.';
  }
  if (!data.reason || data.reason.trim().length < 3) {
    errors.reason = 'Please provide a brief reason or symptoms for the visit.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateIcsCalendarContent(appt: Appointment): string {
  // Convert date and time slot into approximate ISO string
  const dateFormatted = appt.date.replace(/-/g, '');
  // Extract hour & minute
  let hour = 10;
  let minute = 0;
  const match = appt.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (match) {
    hour = parseInt(match[1], 10);
    minute = parseInt(match[2], 10);
    const meridian = match[3].toUpperCase();
    if (meridian === 'PM' && hour < 12) hour += 12;
    if (meridian === 'AM' && hour === 12) hour = 0;
  }

  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const startTime = `${dateFormatted}T${pad(hour)}${pad(minute)}00`;
  const endHour = hour + (minute + 30 >= 60 ? 1 : 0);
  const endMin = (minute + 30) % 60;
  const endTime = `${dateFormatted}T${pad(endHour)}${pad(endMin)}00`;

  const summary = `Doctor Appointment with ${appt.doctorName} (${appt.doctorSpecialty})`;
  const description = `MediMind Appointment ID: ${appt.id}\\nPatient: ${appt.patientName}\\nType: ${appt.isOnline ? 'Online Video Consultation' : 'In-Person Clinic Visit'}\\nReason: ${appt.reason}`;
  const location = appt.isOnline ? 'Online Video Call (MediMind App)' : appt.clinicAddress;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MediMind Health//Doctor Booking//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:medimind-${appt.id}@medimind.health`,
    `DTSTAMP:${dateFormatted}T000000Z`,
    `DTSTART:${startTime}`,
    `DTEND:${endTime}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
