import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { shouldReduceMotion } from '../../styles/motion';

interface AudioWaveformProps {
  isRecording: boolean;
  onAudioLevelChange?: (level: number) => void;
  onStreamReady?: (stream: MediaStream) => void;
  barCount?: number;
  className?: string;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  isRecording,
  onAudioLevelChange,
  onStreamReady,
  barCount = 14,
  className = '',
}) => {
  const [frequencies, setFrequencies] = useState<number[]>(() =>
    new Array(barCount).fill(4)
  );
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const reducedMotion = shouldReduceMotion();

  useEffect(() => {
    if (!isRecording) {
      // Delay releasing tracks slightly so recorder can flush its final chunks
      const timer = setTimeout(() => {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close().catch(() => {});
          audioContextRef.current = null;
        }
      }, 350);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      setFrequencies(new Array(barCount).fill(4));
      onAudioLevelChange?.(0);
      setPermissionError(null);
      return () => clearTimeout(timer);
    }

    let isMounted = true;

    async function initAudio() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Microphone access is not supported by your browser environment.');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        mediaStreamRef.current = stream;
        onStreamReady?.(stream);

        const AudioContextClass =
          window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioContextRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.65;
        analyserRef.current = analyser;

        const source = ctx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateWaveform = () => {
          if (!isMounted) return;

          analyser.getByteFrequencyData(dataArray);

          // Calculate average energy
          let sum = 0;
          const sliceSize = Math.floor(dataArray.length / barCount);
          const nextBars: number[] = [];

          for (let i = 0; i < barCount; i++) {
            const start = i * sliceSize;
            let barSum = 0;
            for (let j = 0; j < sliceSize; j++) {
              barSum += dataArray[start + j] || 0;
            }
            const avg = barSum / sliceSize;
            sum += avg;
            // Map 0..255 to bar height between 4px and 36px
            const height = Math.max(4, Math.round((avg / 255) * 36));
            nextBars.push(height);
          }

          const overallVolume = Math.min(1, (sum / barCount) / 140);
          onAudioLevelChange?.(overallVolume);
          setFrequencies(nextBars);

          animationFrameRef.current = requestAnimationFrame(updateWaveform);
        };

        updateWaveform();
      } catch (err: any) {
        console.warn('Microphone permission / access issue:', err);
        if (isMounted) {
          setPermissionError(
            err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.name === 'SecurityError'
              ? 'Microphone blocked: click the lock/settings icon in the address bar, set Microphone to "Allow", and reload.'
              : 'Unable to access microphone. Please check your audio device or type your query.'
          );
          onAudioLevelChange?.(0);
        }
      }
    }

    initAudio();

    return () => {
      isMounted = false;
      setTimeout(() => {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close().catch(() => {});
          audioContextRef.current = null;
        }
      }, 350);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isRecording, barCount, onAudioLevelChange]);

  if (permissionError) {
    return (
      <div className={`p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 ${className}`}>
        {permissionError}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center gap-1 h-10 px-2 ${className}`}>
      {frequencies.map((height, idx) => (
        <motion.div
          key={idx}
          animate={reducedMotion ? { height: 12 } : { height }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="w-1.5 rounded-full bg-gradient-to-t from-teal-500 to-emerald-400"
          style={{ minHeight: '4px' }}
        />
      ))}
    </div>
  );
};
