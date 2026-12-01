import { useEffect, useRef, useState } from 'react';
import { History, BookOpen, Settings2 } from 'lucide-react';

import { Header } from '../components/layout/Header';
import { TranslationDisplay } from '../components/dashboard/TranslationDisplay';
import { PhraseBuilder } from '../components/dashboard/PhraseBuilder';
import { QuickPhrases } from '../components/dashboard/QuickPhrases';
import { DemoPanel } from '../components/dashboard/DemoPanel';
import { DeviceStatusCard } from '../components/dashboard/DeviceStatus';
import { DiagnosticsPanel } from '../components/dashboard/DiagnosticsPanel';
import { TranslationHistory } from '../components/dashboard/TranslationHistory';
import { GestureLibrary } from '../components/dashboard/GestureLibrary';
import { VoiceSettingsPanel } from '../components/dashboard/VoiceSettings';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { TooltipProvider } from '../components/ui/Tooltip';

import { useTheme } from '../hooks/useTheme';
import { useSpeech } from '../hooks/useSpeech';
import { useGestureData } from '../hooks/useGestureData';
import { useSettings } from '../hooks/useSettings';
import type { WorkspaceMode } from '../types';

export function Dashboard() {
  const [mode, setMode] = useState<WorkspaceMode>('communication');
  const { theme, toggleTheme } = useTheme();
  const {
    speak,
    stop,
    isSpeaking,
    isLoading: isLoadingSpeech,
    lastSpokenText,
    speechError,
    clearSpeechError,
    supported: speechSupported,
    availableVoices,
    hasAnyVoices,
    getMatchingVoicesCount,
    playRecognitionChime,
  } = useSpeech();
  const {
    currentGesture,
    history,
    phraseWords,
    deviceStatus,
    isBleSupported,
    pushGesture,
    clearHistory,
    clearPhrase,
    backspacePhrase,
    clearSimulatedTelemetry,
  } = useGestureData();
  const { settings, updateSettings, updateVoiceSettings } = useSettings();
  const prevGestureId = useRef<string | null>(null);

  useEffect(() => {
    if (currentGesture && currentGesture.id !== prevGestureId.current) {
      prevGestureId.current = currentGesture.id;

      if (settings.audioFeedback) {
        playRecognitionChime();
      }

      if (settings.voice.autoSpeak && speechSupported) {
        void speak(currentGesture.label, settings.voice);
      }
    }
  }, [currentGesture, settings.voice, settings.audioFeedback, speechSupported, speak, playRecognitionChime]);

  const handleManualPhrase = (label: string) => {
    pushGesture(label, undefined, 'manual');
  };

  const handleSimulate = (label: string, confidence: number, latencyMs = 24) => {
    pushGesture(label, confidence, 'simulated', latencyMs);
  };

  const handleManualSpeak = () => {
    if (currentGesture) void speak(currentGesture.label, settings.voice);
  };

  const handlePhraseSpeak = (phrase: string) => {
    void speak(phrase, settings.voice);
  };

  const handleReplay = (text: string) => {
    void speak(text, settings.voice);
  };

  const handleTestVoice = () => {
    void speak('Voxera voice output is active.', settings.voice);
  };

  const matchingVoicesCount = getMatchingVoicesCount(settings.voice.language);

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          deviceStatus={deviceStatus}
          mode={mode}
          onModeChange={setMode}
        />

        <main className="mx-auto max-w-screen-xl px-4 py-4 md:px-6 md:py-5">
          {mode === 'communication' ? (
            /* Communication Mode: focused on translated message + quick phrases side by side */
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
              {/* Left: Primary message + phrase builder */}
              <div className="space-y-4">
                <TranslationDisplay
                  gesture={currentGesture}
                  isSpeaking={isSpeaking}
                  isLoadingSpeech={isLoadingSpeech}
                  lastSpokenText={lastSpokenText}
                  speechError={speechError}
                  onClearSpeechError={clearSpeechError}
                  speechSupported={speechSupported}
                  showConfidence={settings.showConfidence}
                  onSpeak={handleManualSpeak}
                  onStop={stop}
                />

                {settings.phraseBuilderMode && (
                  <PhraseBuilder
                    words={phraseWords}
                    isSpeaking={isSpeaking}
                    speechSupported={speechSupported}
                    onSpeak={handlePhraseSpeak}
                    onStop={stop}
                    onBackspace={backspacePhrase}
                    onClear={clearPhrase}
                  />
                )}
              </div>

              {/* Right: Quick phrases alongside main translation output + History/Gestures/Settings */}
              <div className="space-y-4">
                <QuickPhrases onSelectPhrase={handleManualPhrase} />

                <aside aria-label="History, gesture reference, and speech settings">
                  <Tabs defaultValue="history" className="w-full">
                    <TabsList className="grid h-auto w-full grid-cols-3">
                      <TabsTrigger value="history" className="min-h-[38px] gap-1.5 py-1.5">
                        <History className="h-3.5 w-3.5" />
                        <span className="text-xs">History</span>
                      </TabsTrigger>
                      <TabsTrigger value="library" className="min-h-[38px] gap-1.5 py-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span className="text-xs">Gestures</span>
                      </TabsTrigger>
                      <TabsTrigger value="settings" className="min-h-[38px] gap-1.5 py-1.5">
                        <Settings2 className="h-3.5 w-3.5" />
                        <span className="text-xs">Settings</span>
                      </TabsTrigger>
                    </TabsList>

                    <div className="mt-2.5 rounded-xl border border-border bg-card p-4 shadow-xs">
                      <TabsContent value="history" className="mt-0">
                        <TranslationHistory
                          history={history}
                          onClear={clearHistory}
                          onReplay={speechSupported ? handleReplay : undefined}
                          showConfidence={settings.showConfidence}
                        />
                      </TabsContent>

                      <TabsContent value="library" className="mt-0">
                        <GestureLibrary
                          onTestGesture={label => handleSimulate(label, 0.96, 24)}
                        />
                      </TabsContent>

                      <TabsContent value="settings" className="mt-0">
                        <VoiceSettingsPanel
                          settings={settings}
                          availableVoices={availableVoices}
                          hasAnyVoices={hasAnyVoices}
                          matchingVoicesCount={matchingVoicesCount}
                          onUpdateVoice={updateVoiceSettings}
                          onUpdateApp={updateSettings}
                          onTestVoice={handleTestVoice}
                        />
                      </TabsContent>
                    </div>
                  </Tabs>
                </aside>
              </div>
            </div>
          ) : (
            /* Diagnostics Mode: all hardware status, simulated gesture controls, metrics & Phase 3 prep */
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
              <div className="space-y-4">
                {settings.demoMode ? (
                  <DemoPanel onSimulate={handleSimulate} />
                ) : (
                  <div className="rounded-xl border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">
                    Simulator controls are turned off in Settings. Enable <strong>Simulator controls</strong> to preview mock glove gestures.
                  </div>
                )}

                <TranslationDisplay
                  compact
                  gesture={currentGesture}
                  isSpeaking={isSpeaking}
                  isLoadingSpeech={isLoadingSpeech}
                  lastSpokenText={lastSpokenText}
                  speechError={speechError}
                  onClearSpeechError={clearSpeechError}
                  speechSupported={speechSupported}
                  showConfidence={settings.showConfidence}
                  onSpeak={handleManualSpeak}
                  onStop={stop}
                />

                <DiagnosticsPanel
                  currentGesture={currentGesture}
                  deviceStatus={deviceStatus}
                  voiceSettings={settings.voice}
                  speechSupported={speechSupported}
                  hasAnyVoices={hasAnyVoices}
                  matchingVoicesCount={matchingVoicesCount}
                  isBleSupported={isBleSupported}
                />
              </div>

              <aside aria-label="Device status, flex sensors, and IMU telemetry" className="lg:sticky lg:top-20 lg:self-start">
                <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
                  <DeviceStatusCard
                    status={deviceStatus}
                    isBleSupported={isBleSupported}
                    onClearSimulatedTelemetry={clearSimulatedTelemetry}
                  />
                </div>
              </aside>
            </div>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}
