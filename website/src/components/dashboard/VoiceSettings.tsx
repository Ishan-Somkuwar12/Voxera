import React from 'react';
import { Volume2, Gauge, Languages, Mic, Eye, MessageSquare, Sparkles, Bell, FlaskConical, Play, AlertCircle } from 'lucide-react';
import { Slider } from '../ui/Slider';
import { Select } from '../ui/Select';
import { Switch } from '../ui/Switch';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { LANGUAGE_OPTIONS, ELEVENLABS_PRESET_VOICES } from '../../lib/constants';
import type { AppSettings } from '../../types';

interface VoiceSettingsProps {
  settings: AppSettings;
  availableVoices?: SpeechSynthesisVoice[];
  hasAnyVoices?: boolean;
  matchingVoicesCount?: number;
  onUpdateVoice: (patch: Partial<AppSettings['voice']>) => void;
  onUpdateApp: (patch: Partial<AppSettings>) => void;
  onTestVoice?: () => void;
}

function SettingRow({
  icon: Icon,
  label,
  description,
  control,
}: {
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
          <p className="text-sm font-medium leading-none">{label}</p>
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
  availableVoices = [],
  hasAnyVoices = true,
  matchingVoicesCount = 0,
  onUpdateVoice,
  onUpdateApp,
  onTestVoice,
}: VoiceSettingsProps) {
  const { voice, showConfidence, phraseBuilderMode, audioFeedback, demoMode } = settings;
  const isElevenLabs = voice.engine === 'elevenlabs';

  const ENGINE_OPTIONS = [
    { value: 'webspeech', label: 'Web Speech API (Browser)' },
    { value: 'elevenlabs', label: 'ElevenLabs (API Key)' },
  ] as const;

  const langPrefix = voice.language.split('-')[0].toLowerCase();
  const filteredVoices = availableVoices.filter(v =>
    v.lang.replace('_', '-').toLowerCase().startsWith(langPrefix)
  );
  const voiceChoices = [
    { value: '', label: 'Automatic System Voice' },
    ...(filteredVoices.length > 0 ? filteredVoices : availableVoices).map(v => ({
      value: v.voiceURI,
      label: `${v.name} (${v.lang}${v.localService ? ', local' : ''})`,
    })),
  ];

  return (
    <div className="max-h-72 space-y-4 overflow-y-auto scrollbar-thin pr-1">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="speech-engine"
            className="flex items-center gap-1.5 text-xs font-medium text-foreground"
          >
            <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Speech Engine</span>
          </label>
          {onTestVoice && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onTestVoice}
              className="h-7 px-2 text-xs text-primary-text"
            >
              <Play className="h-3 w-3" />
              <span>Test Voice</span>
            </Button>
          )}
        </div>
        <Select
          id="speech-engine"
          aria-label="Speech Engine"
          value={voice.engine}
          onChange={e => onUpdateVoice({ engine: e.target.value as 'webspeech' | 'elevenlabs' })}
          options={ENGINE_OPTIONS}
        />
      </div>

      {isElevenLabs && (
        <div className="space-y-2.5 rounded-lg border border-dashed border-border bg-muted/35 p-3">
          <p className="text-xs font-medium text-foreground">ElevenLabs Settings</p>
          <div className="space-y-1">
            <label htmlFor="elevenlabs-key" className="text-xs text-muted-foreground">
              API Key
            </label>
            <Input
              id="elevenlabs-key"
              type="password"
              placeholder="xi-api-key-…"
              value={voice.elevenLabsApiKey ?? ''}
              onChange={e => onUpdateVoice({ elevenLabsApiKey: e.target.value })}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="elevenlabs-voice" className="text-xs text-muted-foreground">
              Voice Preset
            </label>
            <Select
              id="elevenlabs-voice"
              value={voice.elevenLabsVoiceId ?? ''}
              onChange={e => onUpdateVoice({ elevenLabsVoiceId: e.target.value })}
              options={ELEVENLABS_PRESET_VOICES.map(v => ({ value: v.id, label: v.name }))}
            />
          </div>
        </div>
      )}

      {!isElevenLabs && (
        <div className="space-y-2.5">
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
            <p className="text-[11px] text-muted-foreground">
              Voice pronunciation accent only (does not translate text).
            </p>
          </div>

          {(!hasAnyVoices || matchingVoicesCount === 0) && (
            <div className="flex items-start gap-2 rounded-lg border border-warning/35 bg-warning/10 p-2 text-xs text-warning-foreground">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {!hasAnyVoices
                  ? 'No browser speech voices detected. Displayed text still works normally.'
                  : `No local voice installed for ${voice.language}; fallback will be used if available.`}
              </span>
            </div>
          )}

          {availableVoices.length > 0 && (
            <div className="space-y-1">
              <label htmlFor="voice-uri" className="text-xs text-muted-foreground">
                System Voice
              </label>
              <Select
                id="voice-uri"
                value={voice.voiceURI ?? ''}
                onChange={e => onUpdateVoice({ voiceURI: e.target.value })}
                options={voiceChoices}
              />
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Gauge className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Speech Speed</span>
          </label>
          <span className="tabular text-xs text-muted-foreground">{voice.rate.toFixed(1)}×</span>
        </div>
        <Slider
          label="Speech speed"
          value={[voice.rate]}
          onValueChange={([v]) => onUpdateVoice({ rate: v })}
          min={0.5}
          max={2}
          step={0.1}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Speech Volume</span>
          </label>
          <span className="tabular text-xs text-muted-foreground">{Math.round(voice.volume * 100)}%</span>
        </div>
        <Slider
          label="Speech volume"
          value={[voice.volume]}
          onValueChange={([v]) => onUpdateVoice({ volume: v })}
          min={0}
          max={1}
          step={0.05}
        />
      </div>

      <div className="border-t border-border pt-3 space-y-3">
        <SettingRow
          icon={Mic}
          label="Auto-speak"
          description="Speak each new phrase automatically"
          control={
            <Switch
              aria-label="Auto-speak"
              checked={voice.autoSpeak}
              onChange={checked => onUpdateVoice({ autoSpeak: checked })}
            />
          }
        />
        <SettingRow
          icon={Bell}
          label="Recognition chime"
          description="Play soft tone on new output"
          control={
            <Switch
              aria-label="Recognition chime"
              checked={audioFeedback}
              onChange={checked => onUpdateApp({ audioFeedback: checked })}
            />
          }
        />
        <SettingRow
          icon={MessageSquare}
          label="Phrase builder"
          description="Combine selected words into sentences"
          control={
            <Switch
              aria-label="Phrase builder"
              checked={phraseBuilderMode}
              onChange={checked => onUpdateApp({ phraseBuilderMode: checked })}
            />
          }
        />
        <SettingRow
          icon={Eye}
          label="Show sample metrics"
          description="Display confidence/timing values when available"
          control={
            <Switch
              aria-label="Show sample metrics"
              checked={showConfidence}
              onChange={checked => onUpdateApp({ showConfidence: checked })}
            />
          }
        />
        <SettingRow
          icon={FlaskConical}
          label="Simulator controls"
          description="Enable simulated gestures in Diagnostics"
          control={
            <Switch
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
