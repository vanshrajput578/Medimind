import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  AlertTriangle,
  Pill,
  ShieldCheck,
  Trash2,
  Plus,
  Phone,
  Save,
  X,
  Smartphone,
} from 'lucide-react';
import { MedicineRemindersModal } from '../medicines/MedicineRemindersModal';
import { motion } from 'motion/react';
import { SPRING, TAP_SCALE, shouldReduceMotion } from '../../styles/motion';
import { GlassCard } from '../common/GlassCard';
import { hapticTap, hapticSuccess, hapticError } from '../../utils/haptics';

export const ProfileView: React.FC = () => {
  const {
    userProfile,
    updateUserProfile,
    medicines,
    deleteMedicine,
    deleteMyData,
  } = useApp();

  // Local form state
  const [name, setName] = useState(userProfile.name);
  const [age, setAge] = useState(userProfile.age);
  const [gender, setGender] = useState(userProfile.gender);
  const [bloodGroup, setBloodGroup] = useState(userProfile.bloodGroup);
  const [allergies, setAllergies] = useState<string[]>(userProfile.allergies || []);
  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [chronicConditions, setChronicConditions] = useState<string[]>(
    userProfile.chronicConditions || []
  );
  const [newConditionInput, setNewConditionInput] = useState('');
  const [emergencyName, setEmergencyName] = useState(userProfile.emergencyContactName);
  const [emergencyPhone, setEmergencyPhone] = useState(userProfile.emergencyContactPhone);
  const [shareWithAI, setShareWithAI] = useState(userProfile.shareWithAI);
  const [hapticsEnabled, setHapticsEnabledState] = useState(userProfile.hapticsEnabled !== false);

  const [isAddMedicineOpen, setIsAddMedicineOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const reducedMotion = shouldReduceMotion();

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const handleAddAllergy = (e: React.KeyboardEvent | React.MouseEvent) => {
    if (newAllergyInput.trim() && !allergies.includes(newAllergyInput.trim())) {
      hapticTap();
      setAllergies([...allergies, newAllergyInput.trim()]);
      setNewAllergyInput('');
    }
  };

  const handleRemoveAllergy = (item: string) => {
    hapticTap();
    setAllergies(allergies.filter((a) => a !== item));
  };

  const handleAddCondition = (e: React.KeyboardEvent | React.MouseEvent) => {
    if (newConditionInput.trim() && !chronicConditions.includes(newConditionInput.trim())) {
      hapticTap();
      setChronicConditions([...chronicConditions, newConditionInput.trim()]);
      setNewConditionInput('');
    }
  };

  const handleRemoveCondition = (item: string) => {
    hapticTap();
    setChronicConditions(chronicConditions.filter((c) => c !== item));
  };

  const handleHapticsToggle = () => {
    const nextVal = !hapticsEnabled;
    setHapticsEnabledState(nextVal);
    if (nextVal) {
      hapticSuccess();
    }
    updateUserProfile({ hapticsEnabled: nextVal });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    hapticSuccess();
    updateUserProfile({
      name,
      age: Number(age),
      gender,
      bloodGroup,
      allergies,
      chronicConditions,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
      shareWithAI,
      hapticsEnabled,
    });
  };

  return (
    <div className="space-y-6 pb-28 pt-1 max-w-full">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Health Profile & Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your personal medical records, allergies, reminders, and data privacy
        </p>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSaveProfile} className="space-y-5">
        {/* Basic Personal Info Card */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Personal Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {/* Name */}
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full h-11 px-3.5 rounded-xl glass-surface-subtle text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Age */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Age (Years)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                min={0}
                max={120}
                className="w-full h-11 px-3.5 rounded-xl glass-surface-subtle text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full h-11 px-3 rounded-xl glass-surface-subtle text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Blood Group */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full h-11 px-3 rounded-xl glass-surface-subtle text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select Blood Group</option>
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Known Allergies & Chronic Conditions */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Medical Alerts & Conditions
            </h2>
          </div>

          {/* Allergies */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Known Drug / Food Allergies
            </label>
            <div className="flex flex-wrap gap-1.5 min-h-[44px] p-2 rounded-2xl glass-surface-subtle items-center">
              {allergies.map((all) => (
                <span
                  key={all}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 text-xs font-medium"
                >
                  <span>{all}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(all)}
                    className="hover:text-red-900 p-0.5"
                    aria-label={`Remove allergy ${all}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1 flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={newAllergyInput}
                  onChange={(e) => setNewAllergyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAllergy(e))}
                  placeholder="Type allergy & press Enter..."
                  className="w-full text-xs bg-transparent border-none focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400 min-h-[36px]"
                />
                <button
                  type="button"
                  onClick={handleAddAllergy}
                  className="text-xs text-teal-600 font-semibold px-2 py-1 min-h-[36px]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Chronic Conditions */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Chronic Conditions (Diabetes, Asthma, Hypertension)
            </label>
            <div className="flex flex-wrap gap-1.5 min-h-[44px] p-2 rounded-2xl glass-surface-subtle items-center">
              {chronicConditions.map((cond) => (
                <span
                  key={cond}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 text-xs font-medium"
                >
                  <span>{cond}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCondition(cond)}
                    className="hover:text-teal-900 p-0.5"
                    aria-label={`Remove condition ${cond}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1 flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={newConditionInput}
                  onChange={(e) => setNewConditionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCondition(e))}
                  placeholder="Type condition & press Enter..."
                  className="w-full text-xs bg-transparent border-none focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400 min-h-[36px]"
                />
                <button
                  type="button"
                  onClick={handleAddCondition}
                  className="text-xs text-teal-600 font-semibold px-2 py-1 min-h-[36px]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Emergency Contact */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 flex items-center justify-center">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Personal Emergency Contact
              </h2>
              <p className="text-[11px] text-slate-500">
                Connected directly to the SOS Emergency quick-dial
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Contact Name & Relation
              </label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="e.g. Priya Sharma (Wife)"
                className="w-full h-11 px-3.5 rounded-xl glass-surface-subtle text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Emergency Phone Number
              </label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-11 px-3.5 rounded-xl glass-surface-subtle text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
              />
            </div>
          </div>
        </GlassCard>

        {/* Haptics & Feedback Toggle */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Tactile Haptic Feedback</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                Vibration feedback on taps, appointments, and emergency alerts.
              </p>
            </div>

            {/* Toggle switch */}
            <motion.button
              type="button"
              role="switch"
              aria-checked={hapticsEnabled}
              onClick={handleHapticsToggle}
              whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none min-h-[44px] min-w-[44px] items-center p-1 ${
                hapticsEnabled ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </motion.button>
          </div>
        </GlassCard>

        {/* AI Health Context Consent Toggle */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Share health profile with AI Chatbot</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                When enabled, your age, allergies, and chronic conditions are securely included in the AI prompt to prevent allergic interactions and give age-appropriate guidance.
              </p>
            </div>

            {/* Toggle switch */}
            <motion.button
              type="button"
              role="switch"
              aria-checked={shareWithAI}
              onClick={() => {
                hapticTap();
                setShareWithAI(!shareWithAI);
              }}
              whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none min-h-[44px] min-w-[44px] items-center p-1 ${
                shareWithAI ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  shareWithAI ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </motion.button>
          </div>
        </GlassCard>

        {/* Save Button */}
        <motion.button
          type="submit"
          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
          transition={SPRING.snappy}
          className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-md shadow-teal-600/25 flex items-center justify-center gap-2 transition-all min-h-[46px]"
        >
          <Save className="w-4 h-4" />
          <span>Save Profile Changes</span>
        </motion.button>
      </form>

      {/* Medicines Management Section */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center">
              <Pill className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Saved Medicine Schedules
              </h2>
              <p className="text-[11px] text-slate-500">
                {medicines.length} medications registered
              </p>
            </div>
          </div>
          <motion.button
            onClick={() => {
              hapticTap();
              setIsAddMedicineOpen(true);
            }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className="py-1.5 px-3 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-semibold flex items-center gap-1 hover:bg-teal-100 transition-colors min-h-[38px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Medicine</span>
          </motion.button>
        </div>

        {medicines.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">
            No medicine reminders set yet. Tap "Add Medicine" to track daily doses.
          </div>
        ) : (
          <div className="space-y-2">
            {medicines.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between p-3 rounded-2xl glass-surface-subtle text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {med.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {med.dosage} · {med.time} ({med.instructions.replace('_', ' ')})
                  </div>
                  <div className="text-[10px] text-teal-600 dark:text-teal-400 mt-0.5">
                    Days: {med.days.join(', ')}
                  </div>
                </div>

                <motion.button
                  onClick={() => {
                    hapticTap();
                    deleteMedicine(med.id);
                  }}
                  whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label={`Delete ${med.name} reminder`}
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Danger Zone: Delete My Data */}
      <GlassCard className="p-5 border-red-200/80 dark:border-red-900/40 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-red-900 dark:text-red-300 uppercase tracking-wider">
              Privacy & Data Erasure
            </h3>
            <p className="text-[11px] text-red-700/80 dark:text-red-400/80 mt-0.5">
              Permanently wipe all locally stored profile info, appointments, and chat history.
            </p>
          </div>
        </div>

        {showDeleteConfirm ? (
          <div className="p-3 rounded-2xl glass-surface border border-red-300 dark:border-red-800 space-y-2">
            <div className="text-xs font-bold text-red-600">
              Confirm Complete Data Deletion?
            </div>
            <p className="text-[11px] text-slate-500">
              This cannot be undone. All your booked appointments, medicine schedules, and saved chats will be removed.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border text-xs font-semibold text-slate-600 dark:text-slate-300 min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  hapticError();
                  deleteMyData();
                  setShowDeleteConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 min-h-[44px]"
              >
                Yes, Delete Everything
              </button>
            </div>
          </div>
        ) : (
          <motion.button
            type="button"
            onClick={() => {
              hapticTap();
              setShowDeleteConfirm(true);
            }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className="py-2.5 px-4 rounded-xl border border-red-300 dark:border-red-800 glass-surface hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 text-xs font-semibold flex items-center gap-1.5 transition-colors min-h-[44px]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete My Data</span>
          </motion.button>
        )}
      </GlassCard>

      {/* Add Medicine Modal */}
      <MedicineRemindersModal
        isOpen={isAddMedicineOpen}
        onClose={() => setIsAddMedicineOpen(false)}
      />
    </div>
  );
};

