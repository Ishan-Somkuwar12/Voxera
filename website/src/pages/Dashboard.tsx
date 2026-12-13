import { useEffect, useRef, useState } from 'react';
import { History, BookOpen, Settings2, AlertTriangle, RefreshCw, Volume2 } from 'lucide-react';

import { Header } from '../components/layout/Header';
import { TeamFooter } from '../components/layout/TeamFooter';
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
  const [bleNoticeDismissed, setBleNoticeDismissed] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const {
    speak,
    stop,
    isSpeaking,
    isLoading: isLoadingSpeech,
    lastSpokenText,
    speechError,
    speechLogs,
    clearSpeechError,
    clearSpeechLogs,
    unlockAudio,
    audioUnlocked,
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
    blePacketLogs,
    isBleSupported,
    bleSupportReason,
    demoActive,
    isDemoAutoPlaying,
    pushGesture,
    clearHistory,
    clearPhrase,
    backspacePhrase,
    clearSimulatedTelemetry,
    clearBleLogs,
    connectBle,
    reconnectBle,
    disconnectBle,
    readBleNow,
    startDemoMode,
    stopDemoMode,
    startDemoAutoLoop,
    stopDemoAutoLoop,
  } = useGestureData();
  const { settings, updateSettings, updateVoiceSettings } = useSettings();
  const prevGestureId = useRef<string | null>(null);

  useEffect(() => {
    if (!settings.demoMode && demoActive) {
      stopDemoMode();
    }
  }, [settings.demoMode, demoActive, stopDemoMode]);

  useEffect(() => {
    if (currentGesture && currentGesture.id !== prevGestureId.current) {
      prevGestureId.current = currentGesture.id;

      const allowAutoSpeak = currentGesture.shouldAutoSpeak !== false;
      if (allowAutoSpeak && settings.voice.autoSpeak && speechSupported) {
        speak(currentGesture.label, settings.voice);
      }

      if (allowAutoSpeak && settings.audioFeedback) {
        playRecognitionChime();
      }
    }
  }, [currentGesture, settings.voice, settings.audioFeedback, speechSupported, speak, playRecognitionChime]);

  const handleConnectGlove = () => {
    unlockAudio({ silentSpeech: true });
    void connectBle();
  };

  const handleReconnectGlove = () => {
    unlockAudio({ silentSpeech: true });
    void reconnectBle();
  };

  const handleManualPhrase = (label: string) => {
    unlockAudio({ silentSpeech: false });
    const reading = pushGesture(label, undefined, 'manual');
    if (reading) {
      prevGestureId.current = reading.id;
      if (settings.voice.autoSpeak && speechSupported) {
        speak(reading.label, settings.voice);
      }
      if (settings.audioFeedback) {
        playRecognitionChime();
      }
    }
  };

  const handleSimulate = (label: string, confidence: number, latencyMs = 24) => {
    unlockAudio({ silentSpeech: false });
    const reading = pushGesture(label, confidence, 'simulated', latencyMs);
    if (reading) {
      prevGestureId.current = reading.id;
      if (settings.voice.autoSpeak && speechSupported) {
        speak(reading.label, settings.voice);
      }
      if (settings.audioFeedback) {
        playRecognitionChime();
      }
    }
  };

  const handleStartDemo = () => {
    unlockAudio({ silentSpeech: false });
    const reading = startDemoMode();
    if (reading) {
      prevGestureId.current = reading.id;
      if (settings.voice.autoSpeak && speechSupported) {
        speak(reading.label, settings.voice);
      }
      if (settings.audioFeedback) {
        playRecognitionChime();
      }
    }
  };

  const handleToggleDemo = () => {
    if (demoActive) {
      stopDemoMode();
    } else {
      handleStartDemo();
    }
  };

  const handleToggleAutoDemo = () => {
    if (isDemoAutoPlaying) {
      stopDemoAutoLoop();
    } else {
      unlockAudio({ silentSpeech: false });
      const reading = startDemoAutoLoop(3500);
      if (reading) {
        prevGestureId.current = reading.id;
        if (settings.voice.autoSpeak && speechSupported) {
          speak(reading.label, settings.voice);
        }
        if (settings.audioFeedback) {
          playRecognitionChime();
        }
      }
    }
  };

  const handleManualSpeak = () => {
    unlockAudio({ silentSpeech: false });
    if (currentGesture) speak(currentGesture.label, settings.voice);
  };

  const handlePhraseSpeak = (phrase: string) => {
    unlockAudio({ silentSpeech: false });
    speak(phrase, settings.voice);
  };

  const handleReplay = (text: string) => {
    unlockAudio({ silentSpeech: false });
    speak(text, settings.voice);
  };

  const handleTestVoice = () => {
    unlockAudio({ silentSpeech: false });
    speak('Voxera voice output is active.', settings.voice);
  };

  const matchingVoicesCount = getMatchingVoicesCount(settings.voice.language);

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          deviceStatus={deviceStatus}
          isBleSupported={isBleSupported}
          bleSupportReason={bleSupportReason}
          onConnect={handleConnectGlove}
          demoEnabled={settings.demoMode}
          demoActive={demoActive}
          onToggleDemo={handleToggleDemo}
          mode={mode}
          onModeChange={setMode}
        />

        <main className="mx-auto w-full max-w-screen-xl flex-1 px-4 py-4 md:px-6 md:py-5">
          {!audioUnlocked && speechSupported && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-accent/60 px-3.5 py-2.5 text-xs text-foreground">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 shrink-0 text-primary-text" />
                <span>
                  Click <strong>Enable Voice Audio</strong> (or anywhere on the page) to allow hands-free BLE &amp; Demo speech output.
                </span>
              </div>
              <button
                type="button"
                onClick={() => unlockAudio({ silentSpeech: true })}
                className="rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                Enable Voice Audio
              </button>
            </div>
          )}
          {mode === 'communication' ? (
            /* Communication Mode: focused on translated message + quick phrases side by side */
            <div className="space-y-4">
              {!isBleSupported && !bleNoticeDismissed && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-2.5 text-xs text-warning-foreground"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      {bleSupportReason ??
                        'Web Bluetooth is unavailable in this browser. Use Chrome or Edge for ESP32 BLE pairing; Quick Phrases and Demo Mode remain active.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBleNoticeDismissed(true)}
                    className="font-medium underline underline-offset-2 hover:opacity-80"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {deviceStatus.connectionError && !deviceStatus.connected && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-urgent/30 bg-urgent/10 px-3.5 py-2.5 text-xs text-urgent-text"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{deviceStatus.connectionError}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {deviceStatus.canReconnect && (
                      <button
                        type="button"
                        onClick={handleReconnectGlove}
                        className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-80"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Reconnect</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMode('diagnostics')}
                      className="font-medium underline underline-offset-2 hover:opacity-80"
                    >
                      Diagnostics
                    </button>
                  </div>
                </div>
              )}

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

                {settings.demoMode && demoActive && !deviceStatus.connected && (
                  <DemoPanel
                    onSimulate={handleSimulate}
                    demoActive={demoActive}
                    isAutoPlaying={isDemoAutoPlaying}
                    onStartDemo={handleStartDemo}
                    onStopDemo={stopDemoMode}
                    onToggleAutoPlay={handleToggleAutoDemo}
                  />
                )}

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
            </div>
          ) : (
            /* Diagnostics Mode: all hardware status, simulated gesture controls, metrics & Phase 3 prep */
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
              <div className="space-y-4">
                {settings.demoMode ? (
                  <DemoPanel
                    onSimulate={handleSimulate}
                    demoActive={demoActive}
                    isAutoPlaying={isDemoAutoPlaying}
                    onStartDemo={handleStartDemo}
                    onStopDemo={stopDemoMode}
                    onToggleAutoPlay={handleToggleAutoDemo}
                  />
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
                  blePacketLogs={blePacketLogs}
                  onClearBleLogs={clearBleLogs}
                  onReadBleNow={readBleNow}
                  voiceSettings={settings.voice}
                  speechSupported={speechSupported}
                  audioUnlocked={audioUnlocked}
                  availableVoices={availableVoices}
                  hasAnyVoices={hasAnyVoices}
                  matchingVoicesCount={matchingVoicesCount}
                  speechError={speechError}
                  speechLogs={speechLogs}
                  onClearSpeechLogs={clearSpeechLogs}
                  isBleSupported={isBleSupported}
                  bleSupportReason={bleSupportReason}
                />
              </div>

              <aside aria-label="Device status and flex sensor telemetry" className="lg:sticky lg:top-20 lg:self-start">
                <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
                  <DeviceStatusCard
                    status={deviceStatus}
                    isBleSupported={isBleSupported}
                    bleSupportReason={bleSupportReason}
                    demoActive={demoActive}
                    onConnect={handleConnectGlove}
                    onReconnect={handleReconnectGlove}
                    onDisconnect={disconnectBle}
                    onToggleDemo={settings.demoMode ? handleToggleDemo : undefined}
                    onClearSimulatedTelemetry={clearSimulatedTelemetry}
                  />
                </div>
              </aside>
            </div>
          )}
        </main>

        <TeamFooter />
      </div>
    </TooltipProvider>
  );
}
