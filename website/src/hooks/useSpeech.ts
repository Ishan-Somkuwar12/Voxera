import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceSettings } from '../types';

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load browser voices
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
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

  // Cleanup on unmount
  useEffect(() => stop, [stop]);

  // Play subtle assistive audio chime on recognition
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
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08); // A5

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      // AudioContext may be blocked before user interaction; ignore silently
    }
  }, []);

  // Primary speak method supporting both Web Speech API and ElevenLabs
  const speak = useCallback(
    async (text: string, settings: VoiceSettings) => {
      if (!text || !text.trim()) return;

      stop();
      setSpeechError(null);

      // 1. ElevenLabs Speech Engine (if configured and selected)
      if (settings.engine === 'elevenlabs') {
        if (!settings.elevenLabsApiKey?.trim()) {
          setSpeechError('ElevenLabs API key missing — falling back to browser voice.');
        } else if (settings.elevenLabsVoiceId) {
          const controller = new AbortController();
          abortControllerRef.current = controller;
          try {
            setIsLoading(true);
            const response = await fetch(
              `https://api.elevenlabs.io/v1/text-to-speech/${settings.elevenLabsVoiceId}?optimize_streaming_latency=3`,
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
              setSpeechError('Audio playback failed.');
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
            setSpeechError('ElevenLabs unavailable — using browser voice.');
          }
        }
      }

      // 2. Native Web Speech API
      if (!('speechSynthesis' in window)) {
        setSpeechError('Text-to-speech is not supported in this browser.');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = settings.language || 'en-US';
      utterance.rate = settings.rate ?? 1.0;
      utterance.pitch = settings.pitch ?? 1.0;
      utterance.volume = settings.volume ?? 1.0;

      if (settings.voiceURI && availableVoices.length > 0) {
        const found = availableVoices.find(v => v.voiceURI === settings.voiceURI);
        if (found) {
          utterance.voice = found;
        }
      } else {
        const matched = availableVoices.find(v => v.lang.startsWith(settings.language));
        if (matched) utterance.voice = matched;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = event => {
        setIsSpeaking(false);
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          setSpeechError(`Speech error: ${event.error}`);
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [availableVoices, stop]
  );

  const clearSpeechError = useCallback(() => setSpeechError(null), []);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  return {
    speak,
    stop,
    isSpeaking,
    isLoading,
    speechError,
    clearSpeechError,
    supported,
    availableVoices,
    playRecognitionChime,
  };
}
