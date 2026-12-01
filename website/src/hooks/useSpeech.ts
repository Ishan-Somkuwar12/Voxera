import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { VoiceSettings } from '../types';

function normalizeLocale(lang: string): string {
  return lang.replace(/_/g, '-').toLowerCase();
}

function mapSpeechErrorMessage(errorCode: string, language: string): string {
  switch (errorCode) {
    case 'synthesis-failed':
      return `Browser speech synthesis is unavailable for "${language}" or on this device. Translated text remains visible — try switching Speech Language or System Voice in Settings.`;
    case 'language-unavailable':
    case 'voice-unavailable':
      return `No browser voice is installed for "${language}". Choose another Speech Language or System Voice in Settings.`;
    case 'not-allowed':
      return 'Browser blocked automatic voice playback. Press Speak or Replay to hear the phrase.';
    case 'audio-busy':
      return 'Device audio channel is currently busy. Try pressing Speak again.';
    case 'network':
      return 'Selected network voice requires internet access. Choose a local System Voice in Settings.';
    default:
      return `Voice output could not start (${errorCode}). The text translation remains preserved.`;
  }
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  // Load browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
    };

    updateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
    };
  }, []);

  const stop = useCallback(() => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setIsLoading(false);
    setIsSpeaking(false);
  }, []);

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

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      // AudioContext may require user interaction before first playback
    }
  }, []);

  const findBestVoice = useCallback(
    (voices: SpeechSynthesisVoice[], settings: VoiceSettings): SpeechSynthesisVoice | null => {
      if (voices.length === 0) return null;

      if (settings.voiceURI) {
        const explicit = voices.find(v => v.voiceURI === settings.voiceURI);
        if (explicit) return explicit;
      }

      const target = normalizeLocale(settings.language || 'en-US');
      const targetPrefix = target.split('-')[0];

      // Prefer local OS voices over remote cloud voices to avoid offline synthesis-failed errors
      const exactLocal = voices.find(v => v.localService && normalizeLocale(v.lang) === target);
      if (exactLocal) return exactLocal;

      const exactAny = voices.find(v => normalizeLocale(v.lang) === target);
      if (exactAny) return exactAny;

      const prefixLocal = voices.find(
        v => v.localService && normalizeLocale(v.lang).startsWith(targetPrefix)
      );
      if (prefixLocal) return prefixLocal;

      return voices.find(v => normalizeLocale(v.lang).startsWith(targetPrefix)) ?? null;
    },
    []
  );

  const speakWithWebSpeech = useCallback(
    (text: string, settings: VoiceSettings) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechError('Text-to-speech is not supported in this browser. Translated text remains visible.');
        return;
      }

      const synth = window.speechSynthesis;
      const freshVoices = availableVoices.length > 0 ? availableVoices : synth.getVoices();

      const attemptSpeak = (allowVoiceBinding: boolean) => {
        const selectedVoice = allowVoiceBinding ? findBestVoice(freshVoices, settings) : null;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = selectedVoice?.lang || settings.language || 'en-US';
        utterance.rate = Math.max(0.5, Math.min(2, settings.rate ?? 1.0));
        utterance.pitch = Math.max(0.5, Math.min(2, settings.pitch ?? 1.0));
        utterance.volume = Math.max(0, Math.min(1, settings.volume ?? 1.0));

        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        utterance.onstart = () => {
          setSpeechError(null);
          setLastSpokenText(text);
          setIsSpeaking(true);
        };
        utterance.onend = () => {
          setIsSpeaking(false);
        };
        utterance.onerror = event => {
          setIsSpeaking(false);
          if (event.error === 'interrupted' || event.error === 'canceled') {
            return;
          }
          // Retry once without explicit voice binding if a selected/remote voice failed
          if (
            allowVoiceBinding &&
            selectedVoice &&
            (event.error === 'synthesis-failed' || event.error === 'voice-unavailable')
          ) {
            attemptSpeak(false);
            return;
          }
          setSpeechError(mapSpeechErrorMessage(event.error, settings.language || 'en-US'));
        };

        utteranceRef.current = utterance;
        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      };

      attemptSpeak(true);
    },
    [availableVoices, findBestVoice]
  );

  const speak = useCallback(
    async (text: string, settings: VoiceSettings) => {
      if (!text || !text.trim()) return;

      const wasActive =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending);

      stop();
      setSpeechError(null);

      // Optional ElevenLabs client engine (only active if user supplies an API key in Settings)
      if (settings.engine === 'elevenlabs') {
        if (!settings.elevenLabsApiKey?.trim()) {
          setSpeechError('ElevenLabs API key missing — using browser Web Speech voice.');
        } else if (settings.elevenLabsVoiceId) {
          const controller = new AbortController();
          abortControllerRef.current = controller;
          try {
            setIsLoading(true);
            const encodedVoiceId = encodeURIComponent(settings.elevenLabsVoiceId.trim());
            const response = await fetch(
              `https://api.elevenlabs.io/v1/text-to-speech/${encodedVoiceId}?optimize_streaming_latency=3`,
              {
                method: 'POST',
                signal: controller.signal,
                headers: {
                  'Content-Type': 'application/json',
                  'xi-api-key': settings.elevenLabsApiKey.trim(),
                },
                body: JSON.stringify({
                  text,
                  model_id: 'eleven_multilingual_v2',
                  voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.75,
                  },
                }),
              }
            );

            if (!response.ok) {
              throw new Error(`ElevenLabs responded with ${response.status}`);
            }

            const blob = await response.blob();
            const audioUrl = URL.createObjectURL(blob);
            audioUrlRef.current = audioUrl;
            const audio = new Audio(audioUrl);
            audio.volume = Math.max(0, Math.min(1, settings.volume));
            audioRef.current = audio;

            setIsLoading(false);
            setLastSpokenText(text);
            setIsSpeaking(true);

            audio.onended = () => {
              setIsSpeaking(false);
              if (audioUrlRef.current === audioUrl) {
                URL.revokeObjectURL(audioUrl);
                audioUrlRef.current = null;
              }
            };
            audio.onerror = () => {
              setIsSpeaking(false);
              setSpeechError('Audio playback failed. Translated text remains visible.');
              if (audioUrlRef.current === audioUrl) {
                URL.revokeObjectURL(audioUrl);
                audioUrlRef.current = null;
              }
            };

            await audio.play();
            return;
          } catch (err) {
            setIsLoading(false);
            setIsSpeaking(false);
            if (err instanceof DOMException && err.name === 'AbortError') {
              return;
            }
            setSpeechError('ElevenLabs voice unavailable — falling back to browser voice.');
          }
        }
      }

      // Defer slightly after cancel() to avoid Chromium's synchronous cancel-then-speak synthesis-failed race
      if (wasActive) {
        speakTimerRef.current = window.setTimeout(() => {
          speakTimerRef.current = null;
          speakWithWebSpeech(text, settings);
        }, 50);
      } else {
        speakWithWebSpeech(text, settings);
      }
    },
    [stop, speakWithWebSpeech]
  );

  const clearSpeechError = useCallback(() => setSpeechError(null), []);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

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
    isLoading,
    lastSpokenText,
    speechError,
    clearSpeechError,
    supported,
    availableVoices,
    hasAnyVoices,
    getMatchingVoicesCount,
    playRecognitionChime,
  };
}
