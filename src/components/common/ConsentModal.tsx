import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Info, Check } from 'lucide-react';

export const ConsentModal: React.FC = () => {
  const { consentModalOpen, setConsentModalOpen, updateUserProfile } = useApp();

  if (!consentModalOpen) return null;

  const handleAccept = () => {
    updateUserProfile({ hasConsented: true });
    setConsentModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 text-slate-800 dark:text-slate-200">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-7 h-7 stroke-[2]" />
        </div>

        <div className="text-center space-y-1.5">
          <h2 id="consent-title" className="text-lg font-bold text-slate-900 dark:text-white">
            Welcome to MediMind
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clinical Safety, Data Privacy & Medical Disclaimer
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/40 text-xs text-slate-700 dark:text-slate-300 space-y-2">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <strong>Informational Guidance Only:</strong> MediMind is an intelligent triage assistant designed to understand symptoms, suggest non-prescription comfort measures, and recommend medical specialties. It does not provide medical diagnoses or prescribe controlled medications.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Check className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <strong>Private & Local:</strong> Your profile data and chat history reside on your device. You can erase all data anytime with "Delete My Data" in your Profile.
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
          In case of chest pain, shortness of breath, or trauma, use the SOS button to call 112 or 108.
        </div>

        <button
          onClick={handleAccept}
          className="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-md shadow-teal-600/20 transition-all min-h-[44px]"
        >
          I Understand & Agree
        </button>
      </div>
    </div>
  );
};
