import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  SpeechAttempt,
  SpeechLogEntry,
  SpeechStatus,
  VoiceSettings,
} from '../types';

const MAX_SPEECH_LOGS = 15;
const SELECTED_VOICE_START_TIMEOUT_MS = 1500;
const DEFAULT_VOICE_START_TIMEOUT_MS = 2200;
const CANCEL_SETTLE_DELAY_MS = 120;
const CHUNK_CONTINUE_DELAY_MS = 25;
export const DEFAULT_SPEECH_CHUNK_MAX_CHARS = 180;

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

function splitTokenByLength(token: string, maxLen: number): string[] {
  const trimmed = token.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLen) return [trimmed];

  const words = trimmed.split(/\s+/);
  const parts: string[] = [];
  let current = '';

  for (const word of words) {
    if (word.length > maxLen) {
      if (current) {
        parts.push(current);
        current = '';
      }
      for (let i = 0; i < word.length; i += maxLen) {
        parts.push(word.slice(i, i + maxLen));
      }
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxLen) {
      current = candidate;
    } else {
      if (current) parts.push(current);
      current = word;
    }
  }

  if (current) parts.push(current);
  return parts;
}

/**
 * Split long speech text into bounded chunks on sentence and clause boundaries
 * while preserving punctuation and natural pauses.
 */
export function splitTextIntoSpeechChunks(
  text: string,
  maxChunkChars: number = DEFAULT_SPEECH_CHUNK_MAX_CHARS
): string[] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return [];

  const limit = Math.max(40, maxChunkChars);
  if (clean.length <= limit) {
    return [clean];
  }

  // Keep sentence-ending punctuation attached to each sentence token
  const rawSentences = clean.match(/[^.!?…]+(?:[.!?…]+|$)/g) ?? [clean];
  const granularTokens: string[] = [];

  for (const rawSentence of rawSentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;
    if (sentence.length <= limit) {
      granularTokens.push(sentence);
      continue;
    }

    // Split oversized sentences on clause punctuation while preserving delimiters
    const clauses = sentence.match(/[^,;:—–]+(?:[,;:—–]+|$)/g) ?? [sentence];
    for (const rawClause of clauses) {
      const clause = rawClause.trim();
      if (!clause) continue;
      if (clause.length <= limit) {
        granularTokens.push(clause);
      } else {
        granularTokens.push(...splitTokenByLength(clause, limit));
      }
    }
  }

  const chunks: string[] = [];
  let buffer = '';

  for (const token of granularTokens) {
    const candidate = buffer ? `${buffer} ${token}` : token;
    if (candidate.length <= limit) {
      buffer = candidate;
    } else {
      if (buffer) chunks.push(buffer);
      buffer = token;
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks;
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

export interface SpeakOptions {
  isPreview?: boolean;
  tagId?: string;
}

export function useSpeech() {
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>('idle');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string | null>(null);
  const [lastSpokenAttempt, setLastSpokenAttempt] = useState<SpeechAttempt | null>(null);
  const [lastConfirmedAttempt, setLastConfirmedAttempt] = useState<SpeechAttempt | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(
    () => typeof window === 'undefined' || !('speechSynthesis' in window)
  );
  const [speechLogs, setSpeechLogs] = useState<SpeechLogEntry[]>([]);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);
  const sessionIdRef = useRef(0);
  const attemptTokenRef = useRef(0);
  const sessionActiveRef = useRef(false);
  const speechStatusRef = useRef<SpeechStatus>('idle');
  const lastLoggedVoiceCountRef = useRef<number>(-1);
  const audioUnlockedRef = useRef(false);

  const webSpeechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const supported = webSpeechSupported;

  const setStatus = useCallback((next: SpeechStatus) => {
    speechStatusRef.current = next;
    setSpeechStatus(next);
  }, []);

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
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      voicesRef.current = voices;
      setAvailableVoices(voices);
      if (voices.length > 0) {
        setVoicesLoaded(true);
      }
      if (voices.length !== lastLoggedVoiceCountRef.current) {
        lastLoggedVoiceCountRef.current = voices.length;
        if (voices.length > 0) {
          const enCount = voices.filter(v => normalizeLocale(v.lang).startsWith('en')).length;
          appendLog('info', `Loaded ${voices.length} browser voices (${enCount} English).`);
        }
      }
    };

    updateVoices();
    const settledTimer = window.setTimeout(() => {
      setVoicesLoaded(true);
    }, 900);

    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);

    return () => {
      window.clearTimeout(settledTimer);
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
          const live = synth.getVoices();
          if (live.length > 0 && live.length !== voicesRef.current.length) {
            voicesRef.current = live;
            setAvailableVoices(live);
            setVoicesLoaded(true);
          }
          if (synth.paused) {
            synth.resume();
          }
          if (options?.silentSpeech !== false && !synth.speaking && !synth.pending && !sessionActiveRef.current) {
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
    const wasBusy =
      sessionActiveRef.current ||
      speechStatusRef.current === 'starting' ||
      speechStatusRef.current === 'speaking';

    sessionIdRef.current++;
    attemptTokenRef.current++;
    sessionActiveRef.current = false;
    clearTimers();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending || synth.paused || utteranceRef.current !== null) {
        synth.cancel();
      }
    }

    utteranceRef.current = null;
    if (wasBusy) {
      setStatus('stopped');
      setLastSpokenAttempt(prev => (prev ? { ...prev, status: 'stopped' } : prev));
    }
  }, [clearTimers, setStatus]);

  const teardownPlayback = useCallback(() => {
    sessionIdRef.current++;
    attemptTokenRef.current++;
    sessionActiveRef.current = false;
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending || synth.paused || utteranceRef.current !== null) {
        synth.cancel();
      }
    }
    utteranceRef.current = null;
  }, [clearTimers]);

  useEffect(() => teardownPlayback, [teardownPlayback]);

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
    (cleanText: string, settings: VoiceSettings, options?: SpeakOptions) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        const msg =
          'Web Speech API (window.speechSynthesis) is unsupported in this browser. Translated text remains visible.';
        sessionActiveRef.current = false;
        setStatus('error');
        setSpeechError(msg);
        appendLog('error', msg);
        return;
      }

      const synth = window.speechSynthesis;
      const safeVolume = Number.isFinite(settings.volume)
        ? Math.max(0, Math.min(1, settings.volume))
        : 1.0;

      const isEnglishLocale = normalizeLocale(settings.language || 'en-US').startsWith('en');
      const normalizedText = isEnglishLocale ? toNaturalSpeechCase(cleanText) : cleanText;
      const chunks = splitTextIntoSpeechChunks(normalizedText, DEFAULT_SPEECH_CHUNK_MAX_CHARS);

      if (chunks.length === 0) {
        sessionActiveRef.current = false;
        setStatus('error');
        const emptyMsg = 'Enter or select a phrase before speaking.';
        setSpeechError(emptyMsg);
        appendLog('warn', emptyMsg);
        return;
      }

      const sessionId = ++sessionIdRef.current;
      const needsCancel =
        synth.speaking ||
        synth.pending ||
        synth.paused ||
        sessionActiveRef.current ||
        utteranceRef.current !== null;

      sessionActiveRef.current = true;
      clearTimers();
      setSpeechError(null);
      setStatus('starting');
      setLastSpokenAttempt({
        id: sessionId,
        text: cleanText,
        status: 'starting',
        isPreview: options?.isPreview,
        tagId: options?.tagId,
      });

      const speakChunk = (chunkIdx: number, mode: 'selected' | 'default', omitLang = false) => {
        if (sessionId !== sessionIdRef.current) return;

        const attemptToken = ++attemptTokenRef.current;
        clearTimers();

        const liveVoices = synth.getVoices();
        if (liveVoices.length > 0 && liveVoices.length !== voicesRef.current.length) {
          voicesRef.current = liveVoices;
          setAvailableVoices(liveVoices);
          setVoicesLoaded(true);
        }
        const voices = liveVoices.length > 0 ? liveVoices : voicesRef.current;

        const selectedVoice =
          mode === 'selected'
            ? resolveBestSpeechVoice(voices, settings.language, settings.voiceURI)
            : null;

        if (
          chunkIdx === 0 &&
          mode === 'selected' &&
          settings.voiceURI &&
          voices.length > 0 &&
          !voices.some(v => v.voiceURI === settings.voiceURI)
        ) {
          appendLog('warn', 'Saved System Voice unavailable; auto-selecting best local voice.');
        }

        const chunkText = chunks[chunkIdx];
        const utterance = new SpeechSynthesisUtterance(chunkText);

        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang || settings.language || 'en-US';
          if (chunkIdx === 0) {
            appendLog(
              'info',
              `${options?.isPreview ? 'Previewing' : 'Speaking'} "${cleanText}"${chunks.length > 1 ? ` (${chunks.length} parts)` : ''} via ${selectedVoice.name} (${selectedVoice.lang}${selectedVoice.localService ? ', local' : ', network'})`
            );
          }
        } else {
          if (!omitLang) {
            utterance.lang = settings.language || 'en-US';
          }
          if (chunkIdx === 0) {
            appendLog(
              'info',
              `${options?.isPreview ? 'Previewing' : 'Speaking'} "${cleanText}" via browser default voice${omitLang ? ' (unconstrained locale)' : ''}`
            );
          }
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
          if (sessionId !== sessionIdRef.current || attemptToken !== attemptTokenRef.current) return;
          startedOrFinished = true;
          clearTimers();
          markAudioUnlocked(true);
          setSpeechError(null);
          if (!options?.isPreview) {
            setLastSpokenText(cleanText);
          }
          setStatus('speaking');
          const speakingAttempt: SpeechAttempt = {
            id: sessionId,
            text: cleanText,
            status: 'speaking',
            isPreview: options?.isPreview,
            tagId: options?.tagId,
          };
          setLastSpokenAttempt(speakingAttempt);
          if (!options?.isPreview) {
            setLastConfirmedAttempt(speakingAttempt);
          }
        };

        utterance.onend = () => {
          if (sessionId !== sessionIdRef.current || attemptToken !== attemptTokenRef.current) return;
          startedOrFinished = true;
          clearTimers();

          if (chunkIdx + 1 < chunks.length) {
            speakTimerRef.current = window.setTimeout(() => {
              if (sessionId === sessionIdRef.current) {
                speakChunk(chunkIdx + 1, mode, omitLang);
              }
            }, CHUNK_CONTINUE_DELAY_MS);
            return;
          }

          utteranceRef.current = null;
          sessionActiveRef.current = false;
          if (!options?.isPreview) {
            setLastSpokenText(cleanText);
          }
          setStatus('completed');
          const completedAttempt: SpeechAttempt = {
            id: sessionId,
            text: cleanText,
            status: 'completed',
            isPreview: options?.isPreview,
            tagId: options?.tagId,
          };
          setLastSpokenAttempt(completedAttempt);
          if (!options?.isPreview) {
            setLastConfirmedAttempt(completedAttempt);
          }
        };

        utterance.onerror = event => {
          if (sessionId !== sessionIdRef.current || attemptToken !== attemptTokenRef.current) return;
          startedOrFinished = true;
          clearTimers();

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
              if (sessionId === sessionIdRef.current && attemptToken === attemptTokenRef.current) {
                speakChunk(chunkIdx, 'default', event.error === 'language-unavailable');
              }
            }, CANCEL_SETTLE_DELAY_MS);
            return;
          }

          if (mode === 'default' && !omitLang && event.error === 'language-unavailable') {
            synth.cancel();
            speakTimerRef.current = window.setTimeout(() => {
              if (sessionId === sessionIdRef.current && attemptToken === attemptTokenRef.current) {
                speakChunk(chunkIdx, 'default', true);
              }
            }, CANCEL_SETTLE_DELAY_MS);
            return;
          }

          utteranceRef.current = null;
          sessionActiveRef.current = false;
          setStatus('error');
          setLastSpokenAttempt({
            id: sessionId,
            text: cleanText,
            status: 'error',
            isPreview: options?.isPreview,
          });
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
          if (
            sessionId !== sessionIdRef.current ||
            attemptToken !== attemptTokenRef.current ||
            startedOrFinished
          ) {
            return;
          }

          if (selectedVoice) {
            appendLog(
              'warn',
              `Voice "${selectedVoice.name}" stalled (${timeoutMs}ms); falling back to browser default.`
            );
            synth.cancel();
            speakTimerRef.current = window.setTimeout(() => {
              if (sessionId === sessionIdRef.current && attemptToken === attemptTokenRef.current) {
                speakChunk(chunkIdx, 'default', false);
              }
            }, CANCEL_SETTLE_DELAY_MS);
          } else {
            appendLog(
              'error',
              'Browser speech synthesis stalled before starting. Check system audio output or select a different System Voice in Settings.'
            );
            synth.cancel();
            utteranceRef.current = null;
            sessionActiveRef.current = false;
            setStatus('error');
            setLastSpokenAttempt({
              id: sessionId,
              text: cleanText,
              status: 'error',
              isPreview: options?.isPreview,
            });
            setSpeechError(
              'Browser speech synthesis did not start. Verify system speaker volume and OS TTS voices.'
            );
          }
        }, timeoutMs);
      };

      if (needsCancel) {
        synth.cancel();
        speakTimerRef.current = window.setTimeout(() => {
          speakTimerRef.current = null;
          if (sessionId === sessionIdRef.current) {
            speakChunk(0, 'selected', false);
          }
        }, CANCEL_SETTLE_DELAY_MS);
      } else {
        // Call synchronously inside user click handler to preserve browser audio activation
        speakChunk(0, 'selected', false);
      }
    },
    [appendLog, clearTimers, markAudioUnlocked, setStatus]
  );

  const speak = useCallback(
    (text: string, settings: VoiceSettings, options?: SpeakOptions) => {
      const cleanText = text.trim().replace(/\s+/g, ' ');
      if (!cleanText) {
        const emptyMsg = 'Enter or select a phrase before speaking.';
        setSpeechError(emptyMsg);
        setStatus('error');
        appendLog('warn', emptyMsg);
        return;
      }

      const safeVolume = Number.isFinite(settings.volume)
        ? Math.max(0, Math.min(1, settings.volume))
        : 1.0;

      if (safeVolume === 0) {
        // Cancel any previous playback if settings changed to mute before this call
        sessionIdRef.current++;
        attemptTokenRef.current++;
        sessionActiveRef.current = false;
        clearTimers();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        utteranceRef.current = null;

        const mutedMsg = 'Speech Volume is set to 0% (muted). Raise Speech Volume in Settings.';
        setStatus('error');
        setSpeechError(mutedMsg);
        appendLog('warn', mutedMsg);
        return;
      }

      speakWithWebSpeech(cleanText, settings, options);
    },
    [appendLog, clearTimers, setStatus, speakWithWebSpeech]
  );

  const previewVoice = useCallback(
    (text: string, settings: VoiceSettings) => {
      speak(text, settings, { isPreview: true });
    },
    [speak]
  );

  const clearSpeechError = useCallback(() => {
    setSpeechError(null);
    if (speechStatusRef.current === 'error') {
      setStatus('idle');
    }
  }, [setStatus]);

  const getMatchingVoicesCount = useCallback(
    (language: string) => {
      const prefix = normalizeLocale(language).split('-')[0];
      return availableVoices.filter(v => normalizeLocale(v.lang).startsWith(prefix)).length;
    },
    [availableVoices]
  );

  const getResolvedVoice = useCallback(
    (language: string, voiceURI?: string) =>
      resolveBestSpeechVoice(availableVoices, language, voiceURI),
    [availableVoices]
  );

  const hasAnyVoices = useMemo(() => availableVoices.length > 0, [availableVoices]);

  const isSpeaking = speechStatus === 'speaking';
  const isLoading = speechStatus === 'starting';

  return {
    speak,
    previewVoice,
    stop,
    isSpeaking,
    isLoading,
    speechStatus,
    lastSpokenAttempt,
    lastConfirmedAttempt,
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
    voicesLoaded,
    hasAnyVoices,
    getMatchingVoicesCount,
    getResolvedVoice,
    playRecognitionChime,
  };
}
