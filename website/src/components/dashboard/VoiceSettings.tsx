import React from 'react';
import {
  Volume2,
  VolumeX,
  Gauge,
  AudioWaveform,
  Languages,
  Mic,
  Eye,
  MessageSquare,
  Bell,
  FlaskConical,
  Play,
  RotateCcw,
  Loader2,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react';
import { Slider } from '../ui/Slider';
import { Select } from '../ui/Select';
import { Switch } from '../ui/Switch';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { resolveBestSpeechVoice } from '../../hooks/useSpeech';
import { LANGUAGE_OPTIONS } from '../../lib/constants';
import type { AppSettings, SpeechStatus } from '../../types';

interface VoiceSettingsProps {
  settings: AppSettings;
  speechSupported?: boolean;
  speechStatus?: SpeechStatus;
  speechError?: string | null;
  isPreviewing?: boolean;
  availableVoices?: SpeechSynthesisVoice[];
  voicesLoaded?: boolean;
  hasAnyVoices?: boolean;
  matchingVoicesCount?: number;
  onUpdateVoice: (patch: Partial<AppSettings['voice']>) => void;
  onUpdateApp: (patch: Partial<AppSettings>) => void;
  onTestVoice?: () => void;
  onStopVoice?: () => void;
  onClearSpeechError?: () => void;
}

function SettingRow({
  id,
  icon: Icon,
  label,
  description,
  control,
}: {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description?: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <div>
          <label htmlFor={id} className="cursor-pointer text-sm font-medium leading-none">
            {label}
          </label>
          {description && (
            <p className="mt-1 text-xs leading-snug text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

export function VoiceSettingsPanel({
  settings,
  speechSupported = true,
  speechStatus = 'idle',
  speechError = null,
  isPreviewing = false,
  availableVoices = [],
  voicesLoaded = true,
  hasAnyVoices = true,
  matchingVoicesCount = 0,
  onUpdateVoice,
  onUpdateApp,
  onTestVoice,
  onStopVoice,
  onClearSpeechError,
}: VoiceSettingsProps) {
  const { voice, showConfidence, phraseBuilderMode, audioFeedback, demoMode } = settings;
  const safePitch = Number.isFinite(voice.pitch) ? (voice.pitch as number) : 1.0;

  const langPrefix = voice.language.split('-')[0].toLowerCase();
  const filteredVoices = availableVoices.filter(v =>
    v.lang.replace('_', '-').toLowerCase().startsWith(langPrefix)
  );
  const otherVoices = availableVoices.filter(
    v => !v.lang.replace('_', '-').toLowerCase().startsWith(langPrefix)
  );

  const voiceChoices = [
    {
      value: '',
      label:
        filteredVoices.length > 0
          ? `Automatic (${filteredVoices.length} matching)`
          : 'Automatic System Voice',
    },
    ...filteredVoices.map(v => ({
      value: v.voiceURI,
      label: `${v.name} (${v.lang}${v.localService ? ', local' : ', network'})`,
    })),
    ...otherVoices.map(v => ({
      value: v.voiceURI,
      label: `${v.name} (${v.lang}${v.localService ? ', local' : ', network'})`,
    })),
  ];

  const resolvedVoice = resolveBestSpeechVoice(
    availableVoices,
    voice.language,
    voice.voiceURI
  );
  const activeVoiceLabel = resolvedVoice
    ? resolvedVoice.name
    : speechSupported
      ? 'Browser Default Voice'
      : 'Speech Unavailable';
  const activeVoiceLocale = resolvedVoice?.lang || voice.language;
  const isCustomTuning =
    Math.abs(voice.rate - 1.0) > 0.01 ||
    Math.abs(safePitch - 1.0) > 0.01 ||
    Math.abs(voice.volume - 1.0) > 0.01;

  const isPreviewBusy =
    speechStatus === 'starting' || speechStatus === 'speaking';

  const statusBadge = (() => {
    if (!speechSupported) return <Badge variant="warning">Unsupported</Badge>;
    if (speechStatus === 'starting') return <Badge variant="info">Starting…</Badge>;
    if (speechStatus === 'speaking') {
      return <Badge variant="solid">{isPreviewing ? 'Previewing' : 'Speaking'}</Badge>;
    }
    if (speechStatus === 'stopped') return <Badge variant="muted">Stopped</Badge>;
    if (speechStatus === 'completed') return <Badge variant="success">Ready · Spoken</Badge>;
    if (speechStatus === 'error') return <Badge variant="destructive">Audio Error</Badge>;
    return <Badge variant="muted">Ready</Badge>;
  })();

  return (
    <div className="space-y-4">
      {/* Active Voice Summary & Preview */}
      <div className="rounded-lg border border-border bg-background/70 p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-foreground">Active Voice</span>
              {statusBadge}
            </div>
            <p
              className="mt-1 truncate text-sm font-semibold text-foreground"
              title={activeVoiceLabel}
            >
              {activeVoiceLabel}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground tabular">
              {activeVoiceLocale}
              {resolvedVoice
                ? resolvedVoice.localService
                  ? ' · Local OS voice'
                  : ' · Network voice'
                : speechSupported
                  ? ' · System fallback'
                  : ''}
              {' · '}
              {voice.rate.toFixed(1)}× speed · {safePitch.toFixed(1)}× pitch ·{' '}
              {Math.round(voice.volume * 100)}% vol
            </p>
          </div>

          {speechSupported && (onTestVoice || onStopVoice) && (
            isPreviewBusy && onStopVoice ? (
              <Button
                variant="outline"
                size="md"
                onClick={onStopVoice}
                aria-label="Stop voice preview"
                className="shrink-0 border-primary/60 px-3 text-xs text-primary-text"
              >
                {speechStatus === 'starting' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>Stop</span>
              </Button>
            ) : onTestVoice ? (
              <Button
                variant="secondary"
                size="md"
                onClick={onTestVoice}
                aria-label="Preview active voice"
                className="shrink-0 px-3 text-xs"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Test Voice</span>
              </Button>
            ) : null
          )}
        </div>

        {speechError && (
          <div
            role="status"
            className="flex items-start justify-between gap-2 rounded-md border border-warning/55 bg-warning/12 px-2.5 py-2 text-xs text-warning-foreground"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="leading-snug">{speechError}</span>
            </div>
            {onClearSpeechError && (
              <button
                type="button"
                onClick={onClearSpeechError}
                className="inline-flex min-h-[44px] shrink-0 items-center px-2 font-medium underline underline-offset-2 hover:opacity-80"
              >
                Dismiss
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label
            htmlFor="voice-language"
            className="flex items-center gap-1.5 text-xs font-medium text-foreground"
          >
            <Languages className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Speech Language</span>
          </label>
          <Select
            id="voice-language"
            value={voice.language}
            onChange={e => onUpdateVoice({ language: e.target.value, voiceURI: '' })}
            options={LANGUAGE_OPTIONS}
          />
          <p className="text-xs text-muted-foreground">
            Voice pronunciation accent only (does not translate written text).
          </p>
        </div>

        {!speechSupported ? (
          <div className="flex items-start gap-2 rounded-md border border-warning/55 bg-warning/12 p-2.5 text-xs text-warning-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Web Speech API is unavailable in this browser. On-screen text, phrases, and history still work normally.
            </span>
          </div>
        ) : !voicesLoaded ? (
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 p-2.5 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
            <span>Loading available browser and OS speech voices…</span>
          </div>
        ) : (!hasAnyVoices || matchingVoicesCount === 0) && (
          <div className="flex items-start gap-2 rounded-md border border-warning/55 bg-warning/12 p-2.5 text-xs text-warning-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {!hasAnyVoices
                ? 'No browser speech voices detected on this device yet. Browser default fallback or silent visual output remains active.'
                : `No voice found specifically for ${voice.language}; choose any installed voice below or use system fallback.`}
            </span>
          </div>
        )}

        {speechSupported && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="voice-uri"
                className="flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <Mic className="h-3.5 w-3.5 text-muted-foreground" />
                <span>System Voice</span>
              </label>
              <span className="text-xs text-muted-foreground tabular">
                {availableVoices.length > 0 ? `${availableVoices.length} available` : 'System default'}
              </span>
            </div>
            <Select
              id="voice-uri"
              value={voice.voiceURI ?? ''}
              onChange={e => onUpdateVoice({ voiceURI: e.target.value })}
              options={voiceChoices}
              disabled={availableVoices.length === 0}
            />
            <p className="text-xs text-muted-foreground">
              Available voices depend on your browser and operating system.
            </p>
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-border/70 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">Voice Tuning</span>
          {isCustomTuning && (
            <button
              type="button"
              onClick={() => onUpdateVoice({ rate: 1.0, pitch: 1.0, volume: 1.0 })}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-2.5 text-xs font-medium text-primary-text hover:bg-muted"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset defaults</span>
            </button>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              id="voice-rate-label"
              htmlFor="voice-rate"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <Gauge className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Speech Speed</span>
            </label>
            <span className="tabular text-xs text-muted-foreground">{voice.rate.toFixed(1)}×</span>
          </div>
          <Slider
            id="voice-rate"
            aria-labelledby="voice-rate-label"
            label="Speech speed"
            value={[voice.rate]}
            onValueChange={([v]) => onUpdateVoice({ rate: v })}
            min={0.5}
            max={2}
            step={0.1}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              id="voice-pitch-label"
              htmlFor="voice-pitch"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <AudioWaveform className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Speech Pitch</span>
            </label>
            <span className="tabular text-xs text-muted-foreground">{safePitch.toFixed(1)}×</span>
          </div>
          <Slider
            id="voice-pitch"
            aria-labelledby="voice-pitch-label"
            label="Speech pitch"
            value={[safePitch]}
            onValueChange={([v]) => onUpdateVoice({ pitch: v })}
            min={0.5}
            max={2}
            step={0.1}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              id="voice-volume-label"
              htmlFor="voice-volume"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Speech Volume</span>
            </label>
            <span className="tabular text-xs text-muted-foreground">{Math.round(voice.volume * 100)}%</span>
          </div>
          <Slider
            id="voice-volume"
            aria-labelledby="voice-volume-label"
            label="Speech volume"
            value={[voice.volume]}
            onValueChange={([v]) => onUpdateVoice({ volume: v })}
            min={0}
            max={1}
            step={0.05}
          />
          {voice.volume === 0 && (
            <p className="text-xs font-medium text-warning-foreground">
              Speech Volume is muted (0%). Raise this slider to hear voice output.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 border-t border-border pt-3">
        <SettingRow
          id="setting-auto-speak"
          icon={Mic}
          label="Auto-speak"
          description="Speak each new phrase automatically"
          control={
            <Switch
              id="setting-auto-speak"
              aria-label="Auto-speak"
              checked={voice.autoSpeak}
              onChange={checked => onUpdateVoice({ autoSpeak: checked })}
            />
          }
        />
        <SettingRow
          id="setting-audio-feedback"
          icon={Bell}
          label="Recognition chime"
          description="Play soft tone on new output"
          control={
            <Switch
              id="setting-audio-feedback"
              aria-label="Recognition chime"
              checked={audioFeedback}
              onChange={checked => onUpdateApp({ audioFeedback: checked })}
            />
          }
        />
        <SettingRow
          id="setting-phrase-builder"
          icon={MessageSquare}
          label="Sentence Composer"
          description="Combine selected words & custom phrases into sentences"
          control={
            <Switch
              id="setting-phrase-builder"
              aria-label="Sentence Composer"
              checked={phraseBuilderMode}
              onChange={checked => onUpdateApp({ phraseBuilderMode: checked })}
            />
          }
        />
        <SettingRow
          id="setting-show-confidence"
          icon={Eye}
          label="Show sample metrics"
          description="Display confidence/timing values when available"
          control={
            <Switch
              id="setting-show-confidence"
              aria-label="Show sample metrics"
              checked={showConfidence}
              onChange={checked => onUpdateApp({ showConfidence: checked })}
            />
          }
        />
        <SettingRow
          id="setting-demo-mode"
          icon={FlaskConical}
          label="Simulator controls"
          description="Enable simulated gestures in Diagnostics"
          control={
            <Switch
              id="setting-demo-mode"
              aria-label="Simulator controls"
              checked={demoMode}
              onChange={checked => onUpdateApp({ demoMode: checked })}
            />
          }
        />
      </div>
    </div>
  );
}
