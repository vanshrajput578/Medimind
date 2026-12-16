import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { detectRedFlag } from '../../utils/redFlagDetector';
import {
  Send,
  Mic,
  MicOff,
  Image as ImageIcon,
  X,
  Phone,
  ShieldAlert,
  Calendar,
  Sparkles,
  Trash2,
  Bot,
  User,
  HeartPulse,
  ChevronDown,
} from 'lucide-react';
import { SpecialtyType } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { SPRING, TAP_SCALE, shouldReduceMotion } from '../../styles/motion';
import { hapticTap, hapticEmergency, hapticError, hapticSuccess } from '../../utils/haptics';
import { AiBreathingOrb, OrbState } from './AiBreathingOrb';
import { AudioWaveform } from './AudioWaveform';
import { AnimatedProgressRing } from '../common/AnimatedProgressRing';

export const AIChatView: React.FC = () => {
  const {
    chatMessages,
    setChatMessages,
    clearChatHistory,
    userProfile,
    setSelectedSpecialtyFilter,
    setActiveTab,
    showNotification,
  } = useApp();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    dataUrl: string;
    name: string;
    mimeType: string;
  } | null>(null);

  // Speech Recognition state
  const [isListening, setIsListening] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<string>('');
  const isSendingVoiceRef = useRef<boolean>(false);
  const handleSendMessageRef = useRef<(textToSend?: string) => Promise<void>>(() => Promise.resolve());
  const baseInputRef = useRef<string>('');

  // Dual-pipeline Audio Recording state (MediaRecorder + Web Speech API)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mimeTypeRef = useRef<string>('audio/webm');
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Throttled audio level and auto-stop silence detection
  const lastAudioUpdateRef = useRef<number>(0);
  const hasSpokenRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const reducedMotion = shouldReduceMotion();

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Detect whether user scrolled up away from bottom
  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceToBottom > 120);
  }, []);

  useEffect(() => {
    // Only auto-scroll if user is close to bottom
    const el = scrollContainerRef.current;
    if (el) {
      const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      if (distanceToBottom <= 180) {
        scrollToBottom(true);
      }
    }
  }, [chatMessages, isLoading, scrollToBottom]);

  // Connect MediaRecorder to the microphone stream from AudioWaveform
  const handleStreamReady = useCallback((stream: MediaStream) => {
    try {
      const getSupportedMimeType = () => {
        if (typeof MediaRecorder === 'undefined') return '';
        const types = [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/ogg;codecs=opus',
          'audio/mp4',
          'audio/aac',
        ];
        for (const t of types) {
          if (MediaRecorder.isTypeSupported(t)) return t;
        }
        return '';
      };

      const mime = getSupportedMimeType();
      mimeTypeRef.current = mime || 'audio/webm';
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.start(100);
      mediaRecorderRef.current = recorder;
    } catch (err) {
      console.warn('Notice initializing MediaRecorder:', err);
    }
  }, []);

  // Handler to write spoken text to message box and trigger AI response
  const finishAndSendVoice = useCallback(async () => {
    if (isSendingVoiceRef.current) return;

    // 1. If SpeechRecognition in the browser already transcribed text, use it directly
    const directText = transcriptRef.current.trim();
    if (directText) {
      isSendingVoiceRef.current = true;
      setInput(directText);
      handleSendMessageRef.current(directText);
      transcriptRef.current = '';
      setTimeout(() => {
        isSendingVoiceRef.current = false;
      }, 600);
      return;
    }

    // 2. Otherwise stop MediaRecorder and transcribe audio via server-side Gemini
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.warn('Notice stopping recorder:', e);
      }
    }

    // Immediate minimal delay for last audio chunk
    await new Promise((r) => setTimeout(r, 40));

    if (audioChunksRef.current.length > 0) {
      const audioBlob = new Blob(audioChunksRef.current, {
        type: mimeTypeRef.current || 'audio/webm',
      });
      audioChunksRef.current = [];

      if (audioBlob.size > 500) {
        isSendingVoiceRef.current = true;
        setIsTranscribing(true);
        setInput('Transcribing voice...');

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);

        try {
          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(audioBlob);
          });

          const res = await fetch('/api/transcribe-audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64Data,
              mimeType: mimeTypeRef.current || 'audio/webm',
            }),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            const transcribedText = (data.text || '').trim();
            if (transcribedText) {
              // Write in message box and give response immediately
              setInput(transcribedText);
              handleSendMessageRef.current(transcribedText);
              return;
            }
          }

          setInput('');
          showNotification('No clear speech was detected. Please try speaking again or type your query.', 'info');
        } catch (transcribeErr: any) {
          clearTimeout(timeoutId);
          console.warn('Transcription notice:', transcribeErr?.message || transcribeErr);
          setInput('');
          if (transcribeErr?.name === 'AbortError') {
            showNotification('Voice processing took too long. Please type your query.', 'info');
          }
        } finally {
          setIsTranscribing(false);
          setTimeout(() => {
            isSendingVoiceRef.current = false;
          }, 400);
        }
      }
    }
  }, [showNotification]);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Fast on-device / low-latency Hinglish & Indian English

      recognition.onstart = () => {
        setIsListening(true);
        baseInputRef.current = input.trim();
        transcriptRef.current = '';
        isSendingVoiceRef.current = false;
      };

      recognition.onresult = (event: any) => {
        let interimText = '';
        let finalizedText = '';

        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i];
          const transcriptChunk = item[0]?.transcript || '';
          if (item.isFinal) {
            finalizedText += transcriptChunk;
          } else {
            interimText += transcriptChunk;
          }
        }

        const currentSpoken = (finalizedText + (finalizedText && interimText ? ' ' : '') + interimText).trim();
        const base = baseInputRef.current;
        const fullMessage = base ? `${base} ${currentSpoken}` : currentSpoken;

        if (fullMessage) {
          transcriptRef.current = fullMessage;
          // Capture the Web Speech API's 'onresult' event and correctly append the transcribed text into the chat's input state
          setInput(fullMessage);
        }

        // Once the transcription is finalized, automatically process it as a new user message in the conversation flow
        const lastResult = event.results[event.results.length - 1];
        if (lastResult && lastResult.isFinal && (finalizedText.trim() || fullMessage.trim())) {
          const textToSubmit = (base ? `${base} ${finalizedText.trim()}` : finalizedText.trim()) || fullMessage;
          if (textToSubmit && !isSendingVoiceRef.current) {
            isSendingVoiceRef.current = true;
            setInput(textToSubmit);
            try {
              recognition.stop();
            } catch (e) {}
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
              try {
                mediaRecorderRef.current.stop();
              } catch (e) {}
            }
            setIsListening(false);
            // Process automatically as a new user message in conversation flow
            handleSendMessageRef.current(textToSubmit);
            transcriptRef.current = '';
            baseInputRef.current = '';
            setTimeout(() => {
              isSendingVoiceRef.current = false;
            }, 600);
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition notice:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          hapticError();
          showNotification(
            'Microphone access is blocked. To allow: click the lock or site settings icon in your browser address bar, set Microphone to "Allow", and reload the page.',
            'alert'
          );
        } else if (event.error === 'no-speech') {
          showNotification('No speech detected. Please speak again or type your symptoms.', 'info');
        } else if (event.error === 'audio-capture') {
          hapticError();
          showNotification('No microphone detected. Please check your audio input device or type your symptoms.', 'alert');
        } else if (event.error !== 'aborted') {
          showNotification('Voice input stopped. You can continue by typing your query.', 'info');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const textToSubmit = transcriptRef.current.trim();
        if (textToSubmit && !isSendingVoiceRef.current) {
          isSendingVoiceRef.current = true;
          setInput(textToSubmit);
          handleSendMessageRef.current(textToSubmit);
          transcriptRef.current = '';
          baseInputRef.current = '';
          setTimeout(() => {
            isSendingVoiceRef.current = false;
          }, 600);
        } else if (!textToSubmit) {
          finishAndSendVoice();
        }
      };

      recognitionRef.current = recognition;
    }
  }, [showNotification, finishAndSendVoice, input]);

  const stopVoiceAndProcess = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    hasSpokenRef.current = false;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Error stopping speech recognition:', err);
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.warn('Notice stopping recorder:', err);
      }
    }

    setIsListening(false);

    // Instant zero-delay submission if user's words are already captured
    const directText = transcriptRef.current.trim();
    if (directText && !isSendingVoiceRef.current) {
      isSendingVoiceRef.current = true;
      setInput(directText);
      handleSendMessageRef.current(directText);
      transcriptRef.current = '';
      baseInputRef.current = '';
      setTimeout(() => {
        isSendingVoiceRef.current = false;
      }, 400);
      return;
    }

    finishAndSendVoice();
  }, [finishAndSendVoice]);

  const toggleListening = () => {
    hapticTap();

    if (isListening) {
      stopVoiceAndProcess();
    } else {
      setIsListening(true);
      baseInputRef.current = input.trim();
      transcriptRef.current = '';
      audioChunksRef.current = [];
      isSendingVoiceRef.current = false;
      hasSpokenRef.current = false;

      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (err: any) {
          console.warn('Notice starting speech recognition (recording with audio recorder):', err);
        }
      }
    }
  };

  // Throttled audio level handler (5 updates/sec instead of 60) with auto silence detection
  const handleAudioLevelChange = useCallback(
    (level: number) => {
      const now = Date.now();
      if (now - lastAudioUpdateRef.current > 180) {
        lastAudioUpdateRef.current = now;
        setAudioLevel(level);
      }

      // Auto-detect silence after user has finished speaking to prevent long waiting
      if (level > 0.12) {
        hasSpokenRef.current = true;
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      } else if (hasSpokenRef.current && level < 0.05) {
        if (!silenceTimerRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            stopVoiceAndProcess();
          }, 1400);
        }
      }
    },
    [stopVoiceAndProcess]
  );

  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
    };
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      hapticError();
      showNotification('Please select a valid image file (JPG, PNG, WebP).', 'alert');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage({
        dataUrl: event.target?.result as string,
        name: file.name,
        mimeType: file.type,
      });
      hapticSuccess();
      showNotification(`Attached image: ${file.name}`, 'info');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    hapticTap();
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Helper to extract specialty and clean content
  const parseAIContent = (rawText: string) => {
    let cleanText = rawText;
    let recommendedSpecialty: SpecialtyType | undefined;
    let hasRedFlag = false;

    // Check for red flag marker
    if (cleanText.includes('[RED_FLAG_EMERGENCY:')) {
      hasRedFlag = true;
      cleanText = cleanText.replace(/\[RED_FLAG_EMERGENCY:[^\]]*\]/g, '').trim();
    }

    // Check for recommended specialty marker
    const specMatch = cleanText.match(/\[RECOMMENDED_SPECIALTY:\s*([^\]]+)\]/);
    if (specMatch && specMatch[1]) {
      recommendedSpecialty = specMatch[1].trim() as SpecialtyType;
      cleanText = cleanText.replace(/\[RECOMMENDED_SPECIALTY:[^\]]*\]/g, '').trim();
    }

    return { cleanText, recommendedSpecialty, hasRedFlag };
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = (textToSend || input).trim();
    if (!messageText && !selectedImage) return;

    hapticTap();
    setInput('');
    const attachedImage = selectedImage;
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    // 1. Client-side Red Flag Pre-check (Immediate emergency response)
    const redFlagCheck = detectRedFlag(messageText);

    // Create User Message
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user' as const,
      content: messageText,
      timestamp: Date.now(),
      imageAttachment: attachedImage || undefined,
    };

    // If client-side red flag detected immediately, bypass normal triage
    if (redFlagCheck.isRedFlag) {
      hapticEmergency();
      const emergencyMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant' as const,
        content: `EMERGENCY ALERT: Your symptoms may indicate an acute medical emergency (${redFlagCheck.reason}). Please do not wait for online medical advice. Call emergency responders or go to the nearest emergency room immediately.`,
        timestamp: Date.now() + 50,
        isRedFlag: true,
      };

      setChatMessages((prev) => [...prev, userMessage, emergencyMessage]);
      return;
    }

    // Append user message
    setChatMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // If an image was attached, use image analyzer endpoint
      if (attachedImage) {
        const res = await fetch('/api/analyze-medical-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: attachedImage.dataUrl,
            mimeType: attachedImage.mimeType,
            question: messageText || 'Please explain what this medical document or photo shows in simple language and suggest next steps.',
            userProfile,
          }),
        });

        if (!res.ok) {
          throw new Error('Server returned error while analyzing image');
        }

        const data = await res.json();
        const { cleanText, recommendedSpecialty, hasRedFlag } = parseAIContent(data.text || '');

        if (hasRedFlag) {
          hapticEmergency();
        }

        const assistantMsg = {
          id: `assistant-${Date.now()}`,
          role: 'assistant' as const,
          content: cleanText,
          timestamp: Date.now(),
          recommendedSpecialty,
          isRedFlag: hasRedFlag,
        };

        setChatMessages((prev) => [...prev, assistantMsg]);
        setIsLoading(false);
        return;
      }

      // Standard text streaming call
      const historyForApi = [...chatMessages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          userProfile,
          stream: true,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        const fallbackMsg =
          errorData?.text ||
          errorData?.error ||
          'MediMind AI is temporarily experiencing heavy load. Please try again or connect with our on-call General Physician.';

        setChatMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: fallbackMsg,
            timestamp: Date.now(),
            recommendedSpecialty: 'General Physician',
          },
        ]);
        setIsLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      const assistantMessageId = `assistant-${Date.now()}`;

      // Insert assistant message for streaming
      setChatMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
          isStreaming: true,
        },
      ]);

      if (reader) {
        let buffer = '';
        let streamDone = false;
        while (!streamDone) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';

          for (const part of parts) {
            const trimmed = part.trim();
            if (trimmed.startsWith('data: ')) {
              const dataStr = trimmed.slice(6).trim();
              if (dataStr === '[DONE]') {
                streamDone = true;
                break;
              }

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  accumulatedText += parsed.text;

                  const { cleanText, recommendedSpecialty, hasRedFlag } = parseAIContent(accumulatedText);

                  if (hasRedFlag) {
                    hapticEmergency();
                  }

                  setChatMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantMessageId
                        ? {
                            ...msg,
                            content: cleanText,
                            recommendedSpecialty,
                            isRedFlag: hasRedFlag,
                          }
                        : msg
                    )
                  );
                }
              } catch {
                // partial json chunk, continue
              }
            }
          }
        }
      }

      // Mark streaming done
      const { cleanText, recommendedSpecialty, hasRedFlag } = parseAIContent(accumulatedText);
      setChatMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: cleanText || 'I am here to help. Could you tell me a little more about what symptoms you are experiencing?',
                recommendedSpecialty,
                isRedFlag: hasRedFlag,
                isStreaming: false,
              }
            : msg
        )
      );
    } catch (error: any) {
      console.warn('Chat service notice:', error);
      hapticError();
      setChatMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content:
            'I encountered a temporary connection issue. Please check your network or try again. For urgent health matters, please contact helpline 112 / 108.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleSendMessageRef.current = handleSendMessage;
  }, [handleSendMessage]);

  const handleBookSpecialty = (specialty: SpecialtyType) => {
    hapticTap();
    setSelectedSpecialtyFilter(specialty);
    setActiveTab('doctors');
  };

  // Determine whether to show typing indicator: ONLY while waiting for first chunk of text
  const isAwaitingFirstChunk =
    isLoading &&
    !chatMessages.some((m) => m.isStreaming && m.content.trim().length > 0);

  return (
    <div className="flex flex-col h-[calc(100vh-8.75rem)] max-w-full pb-2 relative">
      {/* Top Chat Bar with Glass Surface */}
      <div className="flex items-center justify-between px-3.5 py-2 glass-surface rounded-2xl mb-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>MediMind AI Triage</span>
              <span className="text-[10px] font-normal text-slate-500">
                · Multilingual (Hindi / Eng / Hinglish)
              </span>
            </div>
          </div>
        </div>

        <motion.button
          onClick={() => {
            hapticTap();
            clearChatHistory();
          }}
          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
          className="text-xs text-slate-500 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Clear chat history"
          aria-label="Clear chat history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Clear Chat</span>
        </motion.button>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-1 space-y-4 pr-1 scrollbar-thin relative flex flex-col"
      >
        {/* AI Breathing Orb in Empty / Fresh Chat State */}
        {(chatMessages.length === 0 || (chatMessages.length === 1 && chatMessages[0].id === 'init-1')) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRING.soft}
            className="pt-4 pb-2 flex flex-col items-center justify-center text-center space-y-3 select-none shrink-0"
          >
            <AiBreathingOrb
              state={isLoading || isTranscribing ? 'thinking' : isListening ? 'listening' : 'idle'}
              audioLevel={audioLevel}
              size="md"
            />
            <div className="space-y-1 max-w-xs px-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                <span>
                  {isListening
                    ? 'AI Listening to your voice...'
                    : isTranscribing
                    ? 'AI Transcribing audio...'
                    : isLoading
                    ? 'AI Analyzing symptoms...'
                    : 'MediMind Clinical AI Online'}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {chatMessages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <motion.div
              key={msg.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={SPRING.soft}
              className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 text-xs leading-relaxed space-y-3 ${
                  isUser
                    ? 'bg-teal-600 text-white rounded-br-sm shadow-md'
                    : msg.isRedFlag
                    ? 'bg-red-50 dark:bg-red-950/70 border-2 border-red-500 text-slate-900 dark:text-red-100 rounded-bl-sm shadow-lg'
                    : 'glass-surface text-slate-800 dark:text-slate-100 rounded-bl-sm shadow-sm'
                }`}
              >
                {/* Image preview if user uploaded one */}
                {msg.imageAttachment && (
                  <div className="rounded-xl overflow-hidden border border-white/20 mb-2 max-w-xs">
                    <img
                      src={msg.imageAttachment.dataUrl}
                      alt={msg.imageAttachment.name}
                      className="w-full max-h-48 object-cover"
                    />
                    <div className="text-[10px] p-1 bg-black/40 text-white truncate">
                      {msg.imageAttachment.name}
                    </div>
                  </div>
                )}

                {/* RED FLAG EMERGENCY CARD (Immediate, high-contrast, zero lag) */}
                {msg.isRedFlag ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-sm">
                      <ShieldAlert className="w-5 h-5 animate-pulse shrink-0" />
                      <span>URGENT: IMMEDIATE MEDICAL ATTENTION NEEDED</span>
                    </div>

                    <p className="text-xs font-semibold text-red-950 dark:text-red-200 leading-normal">
                      {msg.content}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <motion.a
                        href="tel:112"
                        whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                        onClick={hapticEmergency}
                        className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors min-h-[44px]"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call 112 (Emergency)</span>
                      </motion.a>
                      <motion.a
                        href="tel:108"
                        whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                        onClick={hapticEmergency}
                        className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors min-h-[44px]"
                      >
                        <HeartPulse className="w-3.5 h-3.5" />
                        <span>Call 108 (Ambulance)</span>
                      </motion.a>
                    </div>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}

                {/* Pre-filtered Book Appointment Button with container transform layoutId */}
                {msg.recommendedSpecialty && !msg.isRedFlag && (
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <motion.button
                      layoutId={`book-spec-${msg.id}`}
                      onClick={() => handleBookSpecialty(msg.recommendedSpecialty as SpecialtyType)}
                      whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
                      transition={SPRING.snappy}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm shadow-teal-600/25 transition-all min-h-[44px]"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book a {msg.recommendedSpecialty} appointment</span>
                    </motion.button>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </motion.div>
          );
        })}

        {/* 3-Dot Typing indicator: ONLY shown while waiting for initial text chunk */}
        {isAwaitingFirstChunk && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-2.5 items-center"
          >
            <div className="w-7 h-7 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl glass-surface flex items-center gap-1.5 shadow-xs">
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]" />
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Scroll to Latest Button */}
      <AnimatePresence>
        {showScrollBottom && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            onClick={() => {
              hapticTap();
              scrollToBottom(true);
            }}
            className="absolute bottom-20 right-3 z-30 p-2.5 rounded-full glass-surface shadow-lg text-teal-600 dark:text-teal-400 border border-teal-500/20 hover:brightness-105 transition-all flex items-center justify-center min-h-[44px] min-w-[44px]"
            aria-label="Scroll to newest messages"
          >
            <ChevronDown className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Quick Reply Chips with Edge Fade Mask */}
      <div className="py-1.5 scroll-mask-edges overflow-x-auto flex items-center gap-1.5 scrollbar-none shrink-0 px-1 snap-x">
        {[
          'Fever',
          'Headache',
          'Stomach pain',
          'Skin problem',
          'Cold & cough',
        ].map((chip) => (
          <motion.button
            key={chip}
            onClick={() => handleSendMessage(`I have ${chip.toLowerCase()}. What should I do?`)}
            disabled={isLoading}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.snappy}
            className="px-3 py-1.5 rounded-xl glass-surface text-slate-700 dark:text-slate-300 text-xs font-medium whitespace-nowrap active:brightness-95 transition-all disabled:opacity-50 min-h-[38px] snap-start shrink-0"
          >
            {chip}
          </motion.button>
        ))}
      </div>

      {/* Selected Image Attachment Preview */}
      {selectedImage && (
        <div className="flex items-center gap-2 p-2 glass-surface rounded-2xl mb-2 shrink-0">
          <img
            src={selectedImage.dataUrl}
            alt="Preview"
            className="w-12 h-12 object-cover rounded-xl"
          />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {selectedImage.name}
            </div>
            <div className="text-[10px] text-teal-700 dark:text-teal-400">
              Medical image attached (Prescription / Lab / Skin)
            </div>
          </div>
          <motion.button
            onClick={removeImage}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 flex items-center justify-center text-slate-600 dark:text-slate-300 min-h-[32px] min-w-[32px]"
            aria-label="Remove attached image"
          >
            <X className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      )}

      {/* Live Voice Recording Feedback Bar with AudioWaveform */}
      {isListening && (
        <div className="flex items-center justify-between p-3 glass-surface rounded-2xl border border-red-500/30 dark:border-red-500/20 mb-2 shrink-0 shadow-md">
          <div className="flex items-center gap-2.5">
            {/* Clear "Recording" label with red dot */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-950/80 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 font-bold text-xs">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
              <span>Recording</span>
            </div>
            <span className="text-[11px] text-slate-600 dark:text-slate-300 hidden sm:inline">
              Speak now in Hindi, Hinglish, or English
            </span>
          </div>

          {/* Real Audio-reactive Waveform via Web Audio API */}
          <div className="flex-1 max-w-[140px] sm:max-w-[180px] mx-2">
            <AudioWaveform
              isRecording={isListening}
              onAudioLevelChange={handleAudioLevelChange}
              onStreamReady={handleStreamReady}
              barCount={14}
            />
          </div>

          <button
            type="button"
            onClick={toggleListening}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline min-h-[36px] px-2 flex items-center"
          >
            Done
          </button>
        </div>
      )}

      {/* Chat Input Bar with Liquid Glass */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2 shrink-0 pt-1"
      >
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageSelect}
          accept="image/*"
          className="hidden"
          id="chat-image-upload"
        />

        {/* Image Attachment Trigger */}
        <motion.button
          type="button"
          onClick={() => {
            hapticTap();
            fileInputRef.current?.click();
          }}
          whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
          transition={SPRING.snappy}
          className="w-11 h-11 rounded-2xl glass-surface text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors min-h-[44px] min-w-[44px]"
          title="Upload prescription, lab report, or skin image"
          aria-label="Upload medical image"
        >
          <ImageIcon className="w-5 h-5" />
        </motion.button>

        {/* Voice Input Mic Button with Circular Pulse when Recording */}
        <div className="relative">
          {isListening && (
            <motion.div
              animate={{ scale: [1, 1.35], opacity: [0.6, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeOut' }}
              className="absolute -inset-1 rounded-2xl border-2 border-red-500 pointer-events-none"
            />
          )}
          <motion.button
            type="button"
            onClick={toggleListening}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.snappy}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all min-h-[44px] min-w-[44px] relative z-10 ${
              isListening
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'glass-surface text-slate-600 dark:text-slate-300'
            }`}
            title={isListening ? 'Stop recording' : 'Speak your symptoms'}
            aria-label={isListening ? 'Stop voice recording' : 'Start voice input'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </motion.button>
        </div>

        {/* Text Input */}
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isTranscribing ? 'Listening & transcribing your voice...' : 'Type symptoms (Hindi, Hinglish, English)...'}
            disabled={isLoading || isTranscribing}
            className="w-full h-11 pl-4 pr-12 rounded-2xl glass-surface text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
          />
          <motion.button
            type="submit"
            disabled={isLoading || isTranscribing || (!input.trim() && !selectedImage)}
            whileTap={reducedMotion ? undefined : { scale: TAP_SCALE }}
            transition={SPRING.snappy}
            className="absolute right-1.5 top-1.5 w-8 h-8 rounded-xl bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center transition-all disabled:opacity-40 disabled:hover:bg-teal-600 min-h-[32px] min-w-[32px]"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </form>
    </div>
  );
};

