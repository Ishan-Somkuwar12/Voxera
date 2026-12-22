import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SpeechLogEntry, VoiceSettings } from '../types';

const MAX_SPEECH_LOGS = 15;
const SELECTED_VOICE_START_TIMEOUT_MS = 1500;
const DEFAULT_VOICE_START_TIMEOUT_MS = 2200;
const CANCEL_SETTLE_DELAY_MS = 120;

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==';

function normalizeLocale(lang: string): string {
  return lang.replace(/_/g, '-').toLowerCase();
}

export function toNaturalSpeechCase(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  // Convert ALL-CAPS hardware labels ("CALL THE POLICE") to sentence case for clearer OS TTS
  if (trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed)) {
    const lower = trimmed.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return trimmed;
}

const NATURAL_VOICE_HINT =
  /\b(natural|neural|enhanced|premium|aria|jenny|guy|samantha|google us english|google uk english|daniel|karen|zira)\b/i;

function scoreVoice(
  voice: SpeechSynthesisVoice,
  targetLocale: string,
  targetPrefix: string
): number {
  const voiceLang = normalizeLocale(voice.lang);
  const exactMatch = voiceLang === targetLocale;
  const prefixMatch = voiceLang === targetPrefix || voiceLang.startsWith(`${targetPrefix}-`);

  if (!exactMatch && !prefixMatch) {
    return -1;
  }

  let score = 0;
  // Prefer local OS voices over remote voices so offline or blocked-network TTS works reliably
  if (voice.localService) score += 20;
  if (exactMatch) score += 10;
  if (NATURAL_VOICE_HINT.test(voice.name)) score += 6;
  if (voice.default) score += 4;
  return score;
}

function mapSpeechErrorMessage(errorCode: string, language: string): string {
  switch (errorCode) {
    case 'synthesis-failed':
      return `Browser speech synthesis failed for "${language}". Choose another System Voice in Settings or check your OS speech output.`;
    case 'language-unavailable':
    case 'voice-unavailable':
      return `No browser voice is available for "${language}". Choose another Speech Language or System Voice in Settings.`;
    case 'not-allowed':
      return 'Browser blocked automatic voice playback. Click "Enable Voice Audio", Speak, or Demo directly to allow audio.';
    case 'audio-busy':
      return 'Device audio channel is busy. Try pressing Speak again.';
    case 'network':
      return 'Selected network voice requires internet access. Choose a local System Voice in Settings.';
    default:
      return `Voice output error (${errorCode}). Translated text remains visible.`;
  }
}

export function resolveBestSpeechVoice(
  voices: SpeechSynthesisVoice[],
  language: string,
  voiceURI?: string
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  if (voiceURI) {
    const explicit = voices.find(v => v.voiceURI === voiceURI);
    if (explicit) return explicit;
  }

  const target = normalizeLocale(language || 'en-US');
  const targetPrefix = target.split('-')[0];

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
    const score = scoreVoice(voice, target, targetPrefix);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  if (bestVoice) return bestVoice;
  return voices.find(v => v.default) ?? null;
}

export interface UnlockAudioOptions {
  silentSpeech?: boolean;
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speechLogs, setSpeechLogs] = useState<SpeechLogEntry[]>([]);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);
  const attemptIdRef = useRef(0);
  const lastLoggedVoiceCountRef = useRef<number>(-1);
  const audioUnlockedRef = useRef(false);

  const webSpeechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const supported = webSpeechSupported;

  const appendLog = useCallback((level: SpeechLogEntry['level'], message: string) => {
    const entry: SpeechLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date(),
      level,
      message,
    };
    setSpeechLogs(prev => [entry, ...prev].slice(0, MAX_SPEECH_LOGS));
  }, []);

  const clearSpeechLogs = useCallback(() => setSpeechLogs([]), []);

  const clearTimers = useCallback(() => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (watchdogTimerRef.current !== null) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  // Load browser voices synchronously and via async voiceschanged events
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      voicesRef.current = voices;
      setAvailableVoices(voices);
      if (voices.length !== lastLoggedVoiceCountRef.current) {
        lastLoggedVoiceCountRef.current = voices.length;
        if (voices.length > 0) {
          const enCount = voices.filter(v => normalizeLocale(v.lang).startsWith('en')).length;
          appendLog('info', `Loaded ${voices.length} browser voices (${enCount} English).`);
        }
      }
    };

    updateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
    };
  }, [appendLog]);

  const markAudioUnlocked = useCallback((unlocked: boolean) => {
    audioUnlockedRef.current = unlocked;
    setAudioUnlocked(unlocked);
  }, []);

  const unlockAudio = useCallback(
    (options?: UnlockAudioOptions) => {
      try {
        if (typeof window === 'undefined') return;

        if ('speechSynthesis' in window) {
          const synth = window.speechSynthesis;
          synth.getVoices();
          if (synth.paused) {
            synth.resume();
          }
          if (options?.silentSpeech !== false && !synth.speaking && !synth.pending) {
            try {
              const prime = new SpeechSynthesisUtterance(' ');
              prime.volume = 0;
              prime.rate = 2.0;
              synth.speak(prime);
            } catch {
              // ignore prime errors
            }
          }
        }

        if (!audioContextRef.current) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            audioContextRef.current = new AudioCtx();
          }
        }
        if (audioContextRef.current?.state === 'suspended') {
          void audioContextRef.current.resume().catch(() => {});
        }

        if (typeof Audio !== 'undefined') {
          const silentAudio = new Audio(SILENT_WAV_DATA_URI);
          silentAudio.volume = 0.01;
          void silentAudio
            .play()
            .then(() => {
              markAudioUnlocked(true);
            })
            .catch(() => {
              // Autoplay blocked until real user interaction
            });
        } else {
          markAudioUnlocked(true);
        }
      } catch {
        // ignore unlock errors
      }
    },
    [markAudioUnlocked]
  );

  // Automatically unlock Web Audio & Web Speech on the user's first pointer/key interaction
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleFirstInteraction = () => {
      if (!audioUnlockedRef.current) {
        // Keep silentSpeech=false so pointerdown doesn't race with click-triggered Web Speech
        unlockAudio({ silentSpeech: false });
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [unlockAudio]);

  const stop = useCallback(() => {
    attemptIdRef.current++;
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending || synth.paused) {
        synth.cancel();
      }
    }
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, [clearTimers]);

  useEffect(() => stop, [stop]);

  const playRecognitionChime = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioContextRef.current = new AudioCtx();
        }
      }
      const ctx = audioContextRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    } catch {
      // AudioContext may require user interaction before first playback
    }
  }, []);

  const speakWithWebSpeech = useCallback(
    (originalText: string, settings: VoiceSettings) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        const msg =
          'Web Speech API (window.speechSynthesis) is unsupported in this browser. Translated text remains visible.';
        setSpeechError(msg);
        appendLog('error', msg);
        return;
      }

      const synth = window.speechSynthesis;
      const safeVolume = Number.isFinite(settings.volume)
        ? Math.max(0, Math.min(1, settings.volume))
        : 1.0;

      const spokenText = normalizeLocale(settings.language || 'en-US').startsWith('en')
        ? toNaturalSpeechCase(originalText)
        : originalText;

      const attemptSpeak = (mode: 'selected' | 'default', omitLang = false) => {
        const attemptId = ++attemptIdRef.current;
        clearTimers();

        const liveVoices = synth.getVoices();
        if (liveVoices.length > 0 && voicesRef.current.length === 0) {
          voicesRef.current = liveVoices;
          setAvailableVoices(liveVoices);
        }
        const voices = liveVoices.length > 0 ? liveVoices : voicesRef.current;

        const selectedVoice =
          mode === 'selected'
            ? resolveBestSpeechVoice(voices, settings.language, settings.voiceURI)
            : null;

        if (
          mode === 'selected' &&
          settings.voiceURI &&
          voices.length > 0 &&
          !voices.some(v => v.voiceURI === settings.voiceURI)
        ) {
          appendLog('warn', 'Saved System Voice unavailable; auto-selecting best local voice.');
        }

        const utterance = new SpeechSynthesisUtterance(spokenText);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang || settings.language || 'en-US';
          appendLog(
            'info',
            `Speaking "${originalText}" via ${selectedVoice.name} (${selectedVoice.lang}${selectedVoice.localService ? ', local' : ', network'})`
          );
        } else {
          if (!omitLang) {
            utterance.lang = settings.language || 'en-US';
          }
          appendLog(
            'info',
            `Speaking "${originalText}" via browser default voice${omitLang ? ' (unconstrained locale)' : ''}`
          );
        }

        utterance.rate = Number.isFinite(settings.rate)
          ? Math.max(0.5, Math.min(2, settings.rate))
          : 1.0;
        utterance.pitch = Number.isFinite(settings.pitch)
          ? Math.max(0.5, Math.min(2, settings.pitch ?? 1.0))
          : 1.0;
        utterance.volume = safeVolume;

        let startedOrFinished = false;

        utterance.onstart = () => {
          if (attemptId !== attemptIdRef.current) return;
          startedOrFinished = true;
          clearTimers();
          markAudioUnlocked(true);
          setSpeechError(null);
          setLastSpokenText(originalText);
          setIsSpeaking(true);
        };

        utterance.onend = () => {
          if (attemptId !== attemptIdRef.current) return;
          startedOrFinished = true;
          clearTimers();
          setLastSpokenText(originalText);
          setIsSpeaking(false);
        };

        utterance.onerror = event => {
          if (attemptId !== attemptIdRef.current) return;
          startedOrFinished = true;
          clearTimers();
          setIsSpeaking(false);

          if (event.error === 'interrupted' || event.error === 'canceled') {
            return;
          }

          appendLog(
            'error',
            `Speech error "${event.error}" (${selectedVoice ? selectedVoice.name : 'default voice'})`
          );

          if (event.error === 'not-allowed') {
            markAudioUnlocked(false);
          }

          const retryable =
            event.error === 'synthesis-failed' ||
            event.error === 'voice-unavailable' ||
            event.error === 'language-unavailable' ||
            event.error === 'network';

          if (mode === 'selected' && retryable) {
            synth.cancel();
            speakTimerRef.current = window.setTimeout(() => {
              if (attemptId === attemptIdRef.current) {
                attemptSpeak('default', event.error === 'language-unavailable');
              }
            }, CANCEL_SETTLE_DELAY_MS);
            return;
          }

          if (mode === 'default' && !omitLang && event.error === 'language-unavailable') {
            synth.cancel();
            speakTimerRef.current = window.setTimeout(() => {
              if (attemptId === attemptIdRef.current) {
                attemptSpeak('default', true);
              }
            }, CANCEL_SETTLE_DELAY_MS);
            return;
          }

          setSpeechError(mapSpeechErrorMessage(event.error, settings.language || 'en-US'));
        };

        utteranceRef.current = utterance;
        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
        if (synth.paused) {
          synth.resume();
        }

        const timeoutMs = selectedVoice
          ? SELECTED_VOICE_START_TIMEOUT_MS
          : DEFAULT_VOICE_START_TIMEOUT_MS;
        watchdogTimerRef.current = window.setTimeout(() => {
          if (attemptId !== attemptIdRef.current || startedOrFinished) return;

          if (selectedVoice) {
            appendLog(
              'warn',
              `Voice "${selectedVoice.name}" stalled (${timeoutMs}ms); falling back to browser default.`
            );
            synth.cancel();
            speakTimerRef.current = window.setTimeout(() => {
              if (attemptId === attemptIdRef.current) {
                attemptSpeak('default', false);
              }
            }, CANCEL_SETTLE_DELAY_MS);
          } else {
            appendLog(
              'error',
              'Browser speech synthesis stalled before starting. Check system audio output or select a different System Voice in Settings.'
            );
            synth.cancel();
            setIsSpeaking(false);
            setSpeechError(
              'Browser speech synthesis did not start. Verify system speaker volume and OS TTS voices.'
            );
          }
        }, timeoutMs);
      };

      const needsCancel = synth.speaking || synth.pending;
      if (needsCancel) {
        attemptIdRef.current++;
        synth.cancel();
        speakTimerRef.current = window.setTimeout(() => {
          speakTimerRef.current = null;
          attemptSpeak('selected');
        }, CANCEL_SETTLE_DELAY_MS);
      } else {
        // Call synchronously inside user click handler to preserve browser audio activation
        attemptSpeak('selected');
      }
    },
    [appendLog, clearTimers, markAudioUnlocked]
  );

  const speak = useCallback(
    (text: string, settings: VoiceSettings) => {
      if (!text || !text.trim()) return;
      const cleanText = text.trim();
      clearTimers();
      setSpeechError(null);

      const safeVolume = Number.isFinite(settings.volume)
        ? Math.max(0, Math.min(1, settings.volume))
        : 1.0;

      if (safeVolume === 0) {
        const mutedMsg = 'Speech Volume is set to 0% (muted). Raise Speech Volume in Settings.';
        setSpeechError(mutedMsg);
        appendLog('warn', mutedMsg);
        return;
      }

      speakWithWebSpeech(cleanText, settings);
    },
    [appendLog, clearTimers, speakWithWebSpeech]
  );

  const clearSpeechError = useCallback(() => setSpeechError(null), []);

  const getMatchingVoicesCount = useCallback(
    (language: string) => {
      const prefix = normalizeLocale(language).split('-')[0];
      return availableVoices.filter(v => normalizeLocale(v.lang).startsWith(prefix)).length;
    },
    [availableVoices]
  );

  const hasAnyVoices = useMemo(() => availableVoices.length > 0, [availableVoices]);

  return {
    speak,
    stop,
    isSpeaking,
    isLoading: false,
    lastSpokenText,
    speechError,
    speechLogs,
    clearSpeechError,
    clearSpeechLogs,
    unlockAudio,
    audioUnlocked,
    supported,
    webSpeechSupported,
    availableVoices,
    hasAnyVoices,
    getMatchingVoicesCount,
    playRecognitionChime,
  };
}
