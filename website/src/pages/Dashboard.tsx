import { useEffect, useRef } from 'react';
import { Bluetooth, History, BookOpen, Settings2 } from 'lucide-react';

import { Header } from '../components/layout/Header';
import { TranslationDisplay } from '../components/dashboard/TranslationDisplay';
import { PhraseBuilder } from '../components/dashboard/PhraseBuilder';
import { DemoPanel } from '../components/dashboard/DemoPanel';
import { DeviceStatusCard } from '../components/dashboard/DeviceStatus';
import { TranslationHistory } from '../components/dashboard/TranslationHistory';
import { GestureLibrary } from '../components/dashboard/GestureLibrary';
import { VoiceSettingsPanel } from '../components/dashboard/VoiceSettings';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { TooltipProvider } from '../components/ui/Tooltip';

import { useTheme } from '../hooks/useTheme';
import { useSpeech } from '../hooks/useSpeech';
import { useGestureData } from '../hooks/useGestureData';
import { useSettings } from '../hooks/useSettings';

export function Dashboard() {
  const { theme, toggleTheme } = useTheme();
  const {
    speak,
    stop,
    isSpeaking,
    isLoading: isLoadingSpeech,
    speechError,
    clearSpeechError,
    supported: speechSupported,
    availableVoices,
    playRecognitionChime,
  } = useSpeech();
  const {
    currentGesture,
    history,
    phraseWords,
    deviceStatus,
    pushGesture,
    clearHistory,
    clearPhrase,
    backspacePhrase,
  } = useGestureData();
  const { settings, updateSettings, updateVoiceSettings } = useSettings();
  const prevGestureId = useRef<string | null>(null);

  // Auto-speak and chime on new gesture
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

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          deviceStatus={deviceStatus}
          demoMode={settings.demoMode}
        />

        <main className="mx-auto max-w-screen-xl px-4 py-5 md:px-6 md:py-6">
          {/* Two-column layout */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">

            {/* ── Left column: hero + phrase + demo ── */}
            <div className="space-y-4">
              <TranslationDisplay
                gesture={currentGesture}
                isSpeaking={isSpeaking}
                isLoadingSpeech={isLoadingSpeech}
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

              {settings.demoMode && (
                <DemoPanel onSimulate={handleSimulate} />
              )}
            </div>

            {/* ── Right sidebar: tabbed panels ── */}
            <aside aria-label="Device telemetry, history, library, and settings" className="lg:sticky lg:top-20 lg:self-start">
              <Tabs defaultValue="device" className="w-full">
                <TabsList className="w-full grid grid-cols-4 h-auto">
                  <TabsTrigger value="device" aria-label="Device status" className="flex-col gap-1 py-1.5 sm:flex-row sm:gap-1.5">
                    <Bluetooth className="h-3.5 w-3.5" />
                    <span className="text-[11px] sm:text-xs">Device</span>
                  </TabsTrigger>
                  <TabsTrigger value="history" aria-label="Translation history" className="flex-col gap-1 py-1.5 sm:flex-row sm:gap-1.5">
                    <History className="h-3.5 w-3.5" />
                    <span className="text-[11px] sm:text-xs">History</span>
                  </TabsTrigger>
                  <TabsTrigger value="library" aria-label="Gesture library" className="flex-col gap-1 py-1.5 sm:flex-row sm:gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span className="text-[11px] sm:text-xs">Library</span>
                  </TabsTrigger>
                  <TabsTrigger value="settings" aria-label="Voice settings" className="flex-col gap-1 py-1.5 sm:flex-row sm:gap-1.5">
                    <Settings2 className="h-3.5 w-3.5" />
                    <span className="text-[11px] sm:text-xs">Settings</span>
                  </TabsTrigger>
                </TabsList>

                <div className="rounded-lg border border-border bg-card shadow-xs mt-3 p-4">
                  <TabsContent value="device" className="mt-0">
                    <DeviceStatusCard status={deviceStatus} />
                  </TabsContent>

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
                      onUpdateVoice={updateVoiceSettings}
                      onUpdateApp={updateSettings}
                      onTestVoice={handleTestVoice}
                    />
                  </TabsContent>
                </div>
              </Tabs>
            </aside>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
