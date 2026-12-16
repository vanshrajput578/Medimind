import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  MessageSquare,
  FileText,
  ShieldCheck,
  User,
  Volume2,
  Share2,
} from 'lucide-react';

export const VideoConsultationModal: React.FC = () => {
  const { activeVideoAppointment, setActiveVideoAppointment, showNotification } = useApp();

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [activeTab, setActiveTab] = useState<'video' | 'notes'>('video');
  const [callDuration, setCallDuration] = useState(0);
  const [doctorSpeaking, setDoctorSpeaking] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement>(null);

  // Timer for consultation duration
  useEffect(() => {
    if (!activeVideoAppointment) return;

    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    // Audio pulse animation
    const speakInterval = setInterval(() => {
      setDoctorSpeaking((prev) => !prev);
    }, 3000);

    return () => {
      clearInterval(interval);
      clearInterval(speakInterval);
    };
  }, [activeVideoAppointment]);

  // Try to acquire camera for local preview if permitted
  useEffect(() => {
    if (!activeVideoAppointment || isVideoOff) return;

    let stream: MediaStream | null = null;
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((s) => {
        stream = s;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = s;
        }
      })
      .catch(() => {
        // Camera not available or blocked in iframe sandbox - fallback gracefully
      });

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [activeVideoAppointment, isVideoOff]);

  if (!activeVideoAppointment) return null;

  const appt = activeVideoAppointment;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    setActiveVideoAppointment(null);
    showNotification(`Consultation with ${appt.doctorName} concluded. Summary recorded in My Appointments.`, 'success');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-room-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-2xl bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col h-[85vh] sm:h-[80vh]">
        {/* Call Top Header */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <h2 id="video-room-title" className="text-sm font-bold truncate">
                {appt.doctorName}
              </h2>
              <div className="text-[11px] text-teal-400">
                {appt.doctorSpecialty} · Encrypted Tele-Consultation
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 rounded-full bg-slate-800 text-xs font-mono font-medium text-slate-300">
              {formatTime(callDuration)}
            </div>
            <button
              onClick={() => setActiveTab(activeTab === 'video' ? 'notes' : 'video')}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'notes' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Rx Notes</span>
            </button>
          </div>
        </div>

        {/* Video Canvas Stage */}
        <div className="flex-1 relative bg-slate-950 flex items-center justify-center overflow-hidden p-4">
          {activeTab === 'video' ? (
            <div className="w-full h-full relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
              {/* Doctor Main Simulated Video Stream */}
              <div className="text-center space-y-3 z-10 p-6">
                <div className="relative inline-block">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white flex items-center justify-center font-bold text-3xl sm:text-4xl shadow-xl shadow-teal-500/20 mx-auto">
                    {appt.doctorName
                      .replace('Dr. ', '')
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')}
                  </div>
                  {doctorSpeaking && (
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 shadow-md">
                      <Volume2 className="w-3 h-3 animate-bounce" />
                      <span>Speaking</span>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-white font-bold text-base sm:text-lg">
                    {appt.doctorName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Live Feed · 1080p WebRTC Secure Channel
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 max-w-sm mx-auto backdrop-blur-sm">
                  "Hello {appt.patientName}! I have reviewed your symptom notes regarding '{appt.reason}'. How are you feeling right now?"
                </div>
              </div>

              {/* Background ambient lighting */}
              <div className="absolute inset-0 bg-gradient-to-b from-teal-950/20 via-transparent to-slate-950/80 pointer-events-none" />

              {/* Patient Self-View PiP (Picture in Picture) */}
              <div className="absolute bottom-4 right-4 w-28 h-36 sm:w-36 sm:h-48 rounded-2xl overflow-hidden bg-slate-800 border-2 border-teal-500/60 shadow-2xl z-20">
                {isVideoOff ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-2 text-center bg-slate-900">
                    <User className="w-8 h-8 opacity-40 mb-1" />
                    <span className="text-[10px]">Camera Off</span>
                  </div>
                ) : (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute bottom-1 left-2 right-2 text-[10px] text-white/80 font-medium truncate drop-shadow">
                  {appt.patientName} (You)
                </div>
              </div>
            </div>
          ) : (
            /* Prescription & Doctor Notes Panel */
            <div className="w-full h-full bg-slate-900 rounded-2xl p-5 overflow-y-auto space-y-4 text-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-teal-400" />
                  <h3 className="font-bold text-sm text-white">Live Consultation Notes</h3>
                </div>
                <span className="text-xs text-slate-400 font-mono">ID: {appt.id}</span>
              </div>

              <div className="space-y-3 text-xs leading-relaxed">
                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700">
                  <div className="font-semibold text-teal-300 mb-1">Reported Symptoms:</div>
                  <p className="text-slate-300">{appt.reason}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700">
                  <div className="font-semibold text-teal-300 mb-1">Doctor's Clinical Observations:</div>
                  <ul className="list-disc list-inside space-y-1 text-slate-300">
                    <li>Vital parameters reviewed; patient alert and responsive.</li>
                    <li>Advised adequate fluid hydration (2.5L daily) and warm saline rinse.</li>
                    <li>If fever persists beyond 72 hours, recommended complete blood count (CBC).</li>
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-teal-950/40 border border-teal-800/60 text-teal-200 text-[11px]">
                  Electronic prescription (e-Rx) will be generated and signed upon ending this consultation.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Video Call Action Controls Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-3 shrink-0">
          {/* Mute Mic */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              isMuted
                ? 'bg-rose-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Toggle Video */}
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              isVideoOff
                ? 'bg-rose-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title={isVideoOff ? 'Turn video on' : 'Turn video off'}
            aria-label={isVideoOff ? 'Turn video on' : 'Turn video off'}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          {/* End Call Button */}
          <button
            onClick={handleEndCall}
            className="h-12 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/30 active:scale-95 transition-all"
            aria-label="End consultation call"
          >
            <PhoneOff className="w-5 h-5" />
            <span>End Consultation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
