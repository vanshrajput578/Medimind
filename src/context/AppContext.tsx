import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appointment, ChatMessage, Doctor, Medicine, SpecialtyType, UserProfile } from '../types';
import { INITIAL_DOCTORS } from '../data/doctorsData';
import { getTodayDateString, toggleMedicineStatus } from '../utils/medicineUtils';

interface AppContextType {
  activeTab: 'home' | 'chat' | 'doctors' | 'appointments' | 'profile';
  setActiveTab: (tab: 'home' | 'chat' | 'doctors' | 'appointments' | 'profile') => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  doctors: Doctor[];
  appointments: Appointment[];
  bookAppointment: (newAppt: Omit<Appointment, 'id' | 'status' | 'bookingTime'>) => Appointment;
  cancelAppointment: (id: string) => void;
  rescheduleAppointment: (id: string, newDate: string, newSlot: string) => void;
  medicines: Medicine[];
  addMedicine: (med: Omit<Medicine, 'id' | 'logs'>) => void;
  deleteMedicine: (id: string) => void;
  toggleMedicineCheck: (id: string, dateStr?: string) => void;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  clearChatHistory: () => void;
  selectedSpecialtyFilter: SpecialtyType | 'All';
  setSelectedSpecialtyFilter: (spec: SpecialtyType | 'All') => void;
  bookingDoctor: Doctor | null;
  setBookingDoctor: (doc: Doctor | null) => void;
  selectedDoctorDetail: Doctor | null;
  setSelectedDoctorDetail: (doc: Doctor | null) => void;
  activeVideoAppointment: Appointment | null;
  setActiveVideoAppointment: (appt: Appointment | null) => void;
  sosModalOpen: boolean;
  setSosModalOpen: (open: boolean) => void;
  consentModalOpen: boolean;
  setConsentModalOpen: (open: boolean) => void;
  notification: { message: string; type?: 'info' | 'success' | 'alert' } | null;
  showNotification: (message: string, type?: 'info' | 'success' | 'alert') => void;
  deleteMyData: () => void;
}

const STORAGE_KEYS = {
  PROFILE: 'medimate_user_profile',
  APPOINTMENTS: 'medimate_appointments',
  MEDICINES: 'medimate_medicines',
  CHAT: 'medimate_chat_history',
  THEME: 'medimate_theme',
};

import { setHapticsEnabled } from '../utils/haptics';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Rahul Sharma',
  age: 29,
  gender: 'Male',
  bloodGroup: 'B+',
  allergies: ['Penicillin'],
  chronicConditions: ['Mild Allergic Asthma'],
  emergencyContactName: 'Priya Sharma (Wife)',
  emergencyContactPhone: '+91 98765 43210',
  shareWithAI: true,
  hasConsented: true,
  hapticsEnabled: true,
};

const DEFAULT_APPOINTMENTS: Appointment[] = [
  {
    id: 'MM-89421',
    doctorId: 'doc-gen-1',
    doctorName: 'Dr. Rajesh Sharma',
    doctorSpecialty: 'General Physician',
    doctorFee: 600,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    timeSlot: '10:30 AM',
    isOnline: true,
    patientType: 'self',
    patientName: 'Rahul Sharma',
    patientAge: 29,
    patientGender: 'Male',
    reason: 'Follow-up on seasonal cough and throat irritation',
    status: 'upcoming',
    clinicAddress: 'Online Video Consultation (MediMind App)',
    bookingTime: new Date().toISOString(),
  },
  {
    id: 'MM-72109',
    doctorId: 'doc-derm-1',
    doctorName: 'Dr. Ananya Kapoor',
    doctorSpecialty: 'Dermatologist',
    doctorFee: 800,
    date: '2026-10-14',
    timeSlot: '03:30 PM',
    isOnline: false,
    patientType: 'self',
    patientName: 'Rahul Sharma',
    patientAge: 29,
    patientGender: 'Male',
    reason: 'Skin dryness and seasonal allergy checkup',
    status: 'completed',
    clinicAddress: 'GlowSkin Clinic, Greater Kailash 1, New Delhi',
    bookingTime: '2026-10-12T14:20:00Z',
  },
];

const DEFAULT_MEDICINES: Medicine[] = [
  {
    id: 'med-1',
    name: 'Montelukast + Levocetirizine',
    dosage: '10 mg / 5 mg',
    timingCategory: 'night',
    time: '09:30 PM',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    instructions: 'after_food',
    logs: { [getTodayDateString()]: true },
    reminderEnabled: true,
  },
  {
    id: 'med-2',
    name: 'Vitamin D3 (Cholecalciferol)',
    dosage: '60,000 IU',
    timingCategory: 'morning',
    time: '09:00 AM',
    days: ['Sun'],
    instructions: 'with_food',
    logs: {},
    reminderEnabled: true,
  },
  {
    id: 'med-3',
    name: 'B-Complex + Zinc Supplement',
    dosage: '1 Capsule',
    timingCategory: 'morning',
    time: '08:30 AM',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    instructions: 'after_food',
    logs: {},
    reminderEnabled: true,
  },
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'init-1',
    role: 'assistant',
    content: `Namaste! I am MediMind, your personal AI healthcare companion.

I can help understand your symptoms in Hindi, English, or Hinglish, suggest safe home-care comfort measures, and guide you to the right medical specialist.

How can I help you today? You can type your symptoms, upload a lab report or prescription, or tap one of the common topics below.`,
    timestamp: Date.now(),
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'chat' | 'doctors' | 'appointments' | 'profile'>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
      return saved ? JSON.parse(saved) : DEFAULT_APPOINTMENTS;
    } catch {
      return DEFAULT_APPOINTMENTS;
    }
  });

  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEDICINES);
      return saved ? JSON.parse(saved) : DEFAULT_MEDICINES;
    } catch {
      return DEFAULT_MEDICINES;
    }
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHAT);
      return saved ? JSON.parse(saved) : INITIAL_CHAT;
    } catch {
      return INITIAL_CHAT;
    }
  });

  const [selectedSpecialtyFilter, setSelectedSpecialtyFilter] = useState<SpecialtyType | 'All'>('All');
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [selectedDoctorDetail, setSelectedDoctorDetail] = useState<Doctor | null>(null);
  const [activeVideoAppointment, setActiveVideoAppointment] = useState<Appointment | null>(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [consentModalOpen, setConsentModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type?: 'info' | 'success' | 'alert' } | null>(null);

  // Sync theme with document element
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark' | null;
      if (savedTheme) {
        setTheme(savedTheme);
        if (savedTheme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem(STORAGE_KEYS.THEME, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Persist Profile and sync haptics
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
      setHapticsEnabled(userProfile.hapticsEnabled !== false);
    } catch {
      // ignore
    }
  }, [userProfile]);

  // Persist Appointments
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
    } catch {
      // ignore
    }
  }, [appointments]);

  // Persist Medicines
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(medicines));
    } catch {
      // ignore
    }
  }, [medicines]);

  // Persist Chat History
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatMessages));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  const showNotification = (message: string, type: 'info' | 'success' | 'alert' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
    showNotification('Health profile updated successfully', 'success');
  };

  const bookAppointment = (newAppt: Omit<Appointment, 'id' | 'status' | 'bookingTime'>): Appointment => {
    const id = `MM-${Math.floor(10000 + Math.random() * 90000)}`;
    const fullAppt: Appointment = {
      ...newAppt,
      id,
      status: 'upcoming',
      bookingTime: new Date().toISOString(),
    };
    setAppointments((prev) => [fullAppt, ...prev]);
    showNotification(`Appointment confirmed with ${fullAppt.doctorName}! ID: ${id}`, 'success');
    return fullAppt;
  };

  const cancelAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' as const } : a))
    );
    showNotification('Appointment cancelled successfully', 'info');
  };

  const rescheduleAppointment = (id: string, newDate: string, newSlot: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, date: newDate, timeSlot: newSlot, status: 'upcoming' as const } : a
      )
    );
    showNotification(`Appointment rescheduled to ${newDate} at ${newSlot}`, 'success');
  };

  const addMedicine = (med: Omit<Medicine, 'id' | 'logs'>) => {
    const id = `med-${Date.now()}`;
    const newMed: Medicine = {
      ...med,
      id,
      logs: {},
    };
    setMedicines((prev) => [...prev, newMed]);
    showNotification(`Added reminder for ${med.name}`, 'success');
  };

  const deleteMedicine = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    showNotification('Medicine reminder removed', 'info');
  };

  const toggleMedicineCheck = (id: string, dateStr: string = getTodayDateString()) => {
    setMedicines((prev) =>
      prev.map((med) => {
        if (med.id === id) {
          const updated = toggleMedicineStatus(med, dateStr);
          const wasTaken = !!updated.logs[dateStr];
          showNotification(
            wasTaken ? `Marked ${med.name} as taken!` : `Marked ${med.name} as missed`,
            wasTaken ? 'success' : 'info'
          );
          return updated;
        }
        return med;
      })
    );
  };

  const clearChatHistory = () => {
    setChatMessages(INITIAL_CHAT);
    showNotification('Chat history cleared', 'info');
  };

  const deleteMyData = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
      localStorage.removeItem(STORAGE_KEYS.APPOINTMENTS);
      localStorage.removeItem(STORAGE_KEYS.MEDICINES);
      localStorage.removeItem(STORAGE_KEYS.CHAT);
    } catch {
      // ignore
    }
    setUserProfile({
      name: '',
      age: 0,
      gender: '',
      bloodGroup: '',
      allergies: [],
      chronicConditions: [],
      emergencyContactName: '',
      emergencyContactPhone: '',
      shareWithAI: false,
      hasConsented: false,
    });
    setAppointments([]);
    setMedicines([]);
    setChatMessages(INITIAL_CHAT);
    showNotification('All personal data wiped completely from your device.', 'alert');
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        userProfile,
        updateUserProfile,
        doctors: INITIAL_DOCTORS,
        appointments,
        bookAppointment,
        cancelAppointment,
        rescheduleAppointment,
        medicines,
        addMedicine,
        deleteMedicine,
        toggleMedicineCheck,
        chatMessages,
        setChatMessages,
        clearChatHistory,
        selectedSpecialtyFilter,
        setSelectedSpecialtyFilter,
        bookingDoctor,
        setBookingDoctor,
        selectedDoctorDetail,
        setSelectedDoctorDetail,
        activeVideoAppointment,
        setActiveVideoAppointment,
        sosModalOpen,
        setSosModalOpen,
        consentModalOpen,
        setConsentModalOpen,
        notification,
        showNotification,
        deleteMyData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
