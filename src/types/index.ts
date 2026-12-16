export type SpecialtyType = 
  | 'General Physician'
  | 'Cardiologist'
  | 'Dermatologist'
  | 'Pediatrician'
  | 'Gynecologist'
  | 'Orthopedic'
  | 'ENT'
  | 'Psychiatrist';

export interface DoctorReview {
  id: string;
  patientName: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Doctor {
  id: string;
  name: string;
  gender: 'male' | 'female';
  specialty: SpecialtyType;
  qualifications: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  languages: string[];
  availableToday: boolean;
  isOnlineAvailable: boolean;
  nextSlotTime: string;
  clinicAddress: string;
  about: string;
  avatarBg: string;
  reviews: DoctorReview[];
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: SpecialtyType;
  doctorFee: number;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "10:30 AM"
  isOnline: boolean;
  patientType: 'self' | 'family';
  patientName: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  reason: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  clinicAddress: string;
  bookingTime: string;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string; // e.g. "500 mg", "1 tablet"
  timingCategory: 'morning' | 'afternoon' | 'evening' | 'night';
  time: string; // e.g. "08:00 AM"
  days: string[]; // e.g. ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  instructions: 'before_food' | 'after_food' | 'with_food';
  logs: Record<string, boolean>; // key: "YYYY-MM-DD", value: true if taken
  reminderEnabled: boolean;
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | '';
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContactName: string;
  emergencyContactPhone: string;
  shareWithAI: boolean;
  hasConsented: boolean;
  hapticsEnabled?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  isRedFlag?: boolean;
  recommendedSpecialty?: SpecialtyType | string;
  followUpQuestions?: string[];
  imageAttachment?: {
    dataUrl: string;
    name: string;
    mimeType: string;
  };
}

export interface DoctorFilterState {
  searchQuery: string;
  specialty: SpecialtyType | 'All';
  availableTodayOnly: boolean;
  onlineOnly: boolean;
  maxFee: number;
  minRating: number;
  language: string;
}
