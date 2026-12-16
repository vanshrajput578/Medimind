import React from 'react';
import { useApp } from '../../context/AppContext';
import { Phone, ShieldAlert, X, HeartPulse, AlertTriangle, Users } from 'lucide-react';
import { hapticEmergency, hapticTap } from '../../utils/haptics';

export const SOSModal: React.FC = () => {
  const { sosModalOpen, setSosModalOpen, userProfile, setActiveTab } = useApp();

  if (!sosModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-dialog-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-red-200 dark:border-red-950/80 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-600 p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 id="sos-dialog-title" className="text-lg font-bold">
                Emergency Medical Services
              </h2>
              <p className="text-xs text-red-100">
                Tap any button below to connect immediately
              </p>
            </div>
          </div>
          <button
            onClick={() => setSosModalOpen(false)}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            aria-label="Close emergency modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 112 National Emergency */}
            <a
              href="tel:112"
              onClick={() => hapticEmergency()}
              className="flex items-center justify-between p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-900/40 active:scale-[0.96] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-red-600/30">
                  112
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400">
                    National Emergency
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    All-in-one Police & Medical
                  </div>
                </div>
              </div>
              <Phone className="w-5 h-5 text-red-600 dark:text-red-400" />
            </a>

            {/* 108 Ambulance */}
            <a
              href="tel:108"
              onClick={() => hapticEmergency()}
              className="flex items-center justify-between p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 active:scale-[0.96] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-rose-600/30">
                  108
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400">
                    Disaster & Ambulance
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Immediate Hospital Transit
                  </div>
                </div>
              </div>
              <HeartPulse className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </a>
          </div>

          {/* Personal Emergency Contact */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Users className="w-4 h-4 text-teal-600" />
                <span>Your Saved Emergency Contact</span>
              </div>
              <button
                onClick={() => {
                  setSosModalOpen(false);
                  setActiveTab('profile');
                }}
                className="text-xs text-teal-600 dark:text-teal-400 font-medium hover:underline"
              >
                Edit in Profile
              </button>
            </div>

            {userProfile.emergencyContactPhone ? (
              <a
                href={`tel:${userProfile.emergencyContactPhone}`}
                className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-900/50 hover:border-teal-400 transition-colors"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {userProfile.emergencyContactName || 'Emergency Contact'}
                  </div>
                  <div className="text-xs text-teal-600 dark:text-teal-400 font-mono">
                    {userProfile.emergencyContactPhone}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
              </a>
            ) : (
              <div className="p-3 text-center text-xs text-slate-500 dark:text-slate-400">
                No personal emergency contact saved yet. Go to your Profile to add family or primary doctor.
              </div>
            )}
          </div>

          {/* Quick First-Aid Rules */}
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-xs text-slate-700 dark:text-slate-300 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Immediate Life-Safety Protocols</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400 pl-1">
              <li><strong>Chest Pain:</strong> Have person rest quietly in seated position, loosen tight clothing, call 108 immediately.</li>
              <li><strong>Severe Bleeding:</strong> Apply firm, direct continuous pressure with a clean cloth. Do not remove soaked cloth—add more layers.</li>
              <li><strong>Stroke (F.A.S.T):</strong> Check for Face drooping, Arm weakness, Slurred speech. Note the time and rush to hospital.</li>
            </ul>
          </div>
        </div>

        <div className="p-4 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-center shrink-0">
          <button
            onClick={() => setSosModalOpen(false)}
            className="w-full py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs transition-colors"
          >
            Dismiss Emergency Panel
          </button>
        </div>
      </div>
    </div>
  );
};
