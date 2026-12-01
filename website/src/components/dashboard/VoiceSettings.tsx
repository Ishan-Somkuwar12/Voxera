import React from 'react';
import { Volume2, Gauge, Languages, Mic, Eye, MessageSquare, Sparkles, Bell, Zap, Play } from 'lucide-react';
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
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-2 min-w-0 flex-1">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <div>
          <p className="text-sm font-medium leading-none">{label}</p>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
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
  onUpdateVoice,
  onUpdateApp,
  onTestVoice,
}: VoiceSettingsProps) {
  const { voice, showConfidence, phraseBuilderMode, audioFeedback, demoMode } = settings;
  const isElevenLabs = voice.engine === 'elevenlabs';

  const ENGINE_OPTIONS = [
    { value: 'webspeech', label: 'Web Speech API (Browser)' },
    { value: 'elevenlabs', label: 'ElevenLabs (API key required)' },
  ] as const;

  const langPrefix = voice.language.split('-')[0].toLowerCase();
  const filteredVoices = availableVoices.filter(v =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  const voiceChoices = [
    { value: '', label: 'System Default Voice' },
    ...(filteredVoices.length > 0 ? filteredVoices : availableVoices).map(v => ({
      value: v.voiceURI,
      label: `${v.name} (${v.lang})`,
    })),
  ];

  return (
    <div className="space-y-5">
      {/* Voice Engine */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Sparkles className="h-3 w-3" /> Speech Engine
          </label>
          {onTestVoice && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onTestVoice}
              className="h-6 px-2 text-xs text-primary"
            >
              <Play className="h-3 w-3" />
              Test Voice
            </Button>
          )}
        </div>
        <Select
          aria-label="Speech Engine"
          value={voice.engine}
          onChange={e => onUpdateVoice({ engine: e.target.value as 'webspeech' | 'elevenlabs' })}
          options={ENGINE_OPTIONS}
        />
      </div>

      {/* ElevenLabs config */}
      {isElevenLabs && (
        <div className="space-y-3 rounded-md border border-dashed border-border bg-muted/30 p-3">
          <p className="text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
            ElevenLabs Config
          </p>
          <div className="space-y-1.5">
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
          <div className="space-y-1.5">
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

      {/* Language & System Voice */}
      {!isElevenLabs && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="voice-language" className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
              <Languages className="h-3 w-3" /> Language
            </label>
            <Select
              id="voice-language"
              value={voice.language}
              onChange={e => onUpdateVoice({ language: e.target.value, voiceURI: '' })}
              options={LANGUAGE_OPTIONS}
            />
          </div>

          {availableVoices.length > 0 && (
            <div className="space-y-1.5">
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

      {/* Speed */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Gauge className="h-3 w-3" /> Speed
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
        <div className="flex justify-between text-2xs text-muted-foreground">
          <span>0.5× Slow</span>
          <span>2.0× Fast</span>
        </div>
      </div>

      {/* Volume */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Volume2 className="h-3 w-3" /> Volume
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

      <div className="border-t border-border" />

      {/* Toggles */}
      <div className="space-y-3.5">
        <SettingRow
          icon={Mic}
          label="Auto-speak"
          description="Speak each translation immediately"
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
          description="Play subtle tone on new gesture"
          control={
            <Switch
              aria-label="Recognition chime"
              checked={audioFeedback}
              onChange={checked => onUpdateApp({ audioFeedback: checked })}
            />
          }
        />
        <SettingRow
          icon={Eye}
          label="Show confidence"
          description="Display recognition accuracy scores"
          control={
            <Switch
              aria-label="Show confidence"
              checked={showConfidence}
              onChange={checked => onUpdateApp({ showConfidence: checked })}
            />
          }
        />
        <SettingRow
          icon={MessageSquare}
          label="Phrase builder"
          description="Accumulate words into full sentences"
          control={
            <Switch
              aria-label="Phrase builder"
              checked={phraseBuilderMode}
              onChange={checked => onUpdateApp({ phraseBuilderMode: checked })}
            />
          }
        />
        <SettingRow
          icon={Zap}
          label="Demo mode"
          description="Show simulated gesture triggers"
          control={
            <Switch
              aria-label="Demo mode"
              checked={demoMode}
              onChange={checked => onUpdateApp({ demoMode: checked })}
            />
          }
        />
      </div>
    </div>
  );
}
