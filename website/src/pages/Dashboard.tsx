import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RefreshCw, Volume2 } from 'lucide-react';

import { Header, type AppView } from '../components/layout/Header';
import { TeamFooter } from '../components/layout/TeamFooter';
import { TranslationDisplay } from '../components/dashboard/TranslationDisplay';
import { PhraseBuilder } from '../components/dashboard/PhraseBuilder';
import { QuickPhrases } from '../components/dashboard/QuickPhrases';
import { DemoPanel } from '../components/dashboard/DemoPanel';
import { DeviceStatusCard } from '../components/dashboard/DeviceStatus';
import { DiagnosticsPanel } from '../components/dashboard/DiagnosticsPanel';
import { TranslationHistory } from '../components/dashboard/TranslationHistory';
import { GestureLibrary } from '../components/dashboard/GestureLibrary';
import { VoiceSettingsDrawer } from '../components/dashboard/VoiceSettingsDrawer';

import { TooltipProvider } from '../components/ui/Tooltip';

import { useTheme } from '../hooks/useTheme';
import { useSpeech } from '../hooks/useSpeech';
import { useGestureData } from '../hooks/useGestureData';
import { useSettings } from '../hooks/useSettings';
import { usePersonalPhrases } from '../hooks/usePersonalPhrases';

export function Dashboard() {
  const [activeView, setActiveView] = useState<AppView>('speak');
  const [voiceDrawerOpen, setVoiceDrawerOpen] = useState(false);
  const [bleNoticeDismissed, setBleNoticeDismissed] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const {
    speak,
    previewVoice,
    stop,
    isSpeaking,
    isLoading: isLoadingSpeech,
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
    supported: speechSupported,
    availableVoices,
    voicesLoaded,
    hasAnyVoices,
    getMatchingVoicesCount,
    getResolvedVoice,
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
    appendPhraseWord,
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
  const {
    customPhrases,
    favouriteIds,
    lastDeleted,
    storageNotice,
    addPhrase,
    editPhrase,
    deletePhrase,
    undoDelete,
    dismissUndo,
    dismissStorageNotice,
    toggleFavourite,
    isFavourite,
  } = usePersonalPhrases();
  const prevGestureId = useRef<string | null>(null);
  const voiceOpenerRef = useRef<HTMLElement | null>(null);

  const openVoiceSettings = () => {
    voiceOpenerRef.current =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setVoiceDrawerOpen(true);
  };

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
        speak(currentGesture.label, settings.voice, { tagId: currentGesture.id });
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
        speak(reading.label, settings.voice, { tagId: reading.id });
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
        speak(reading.label, settings.voice, { tagId: reading.id });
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
        speak(reading.label, settings.voice, { tagId: reading.id });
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
          speak(reading.label, settings.voice, { tagId: reading.id });
        }
        if (settings.audioFeedback) {
          playRecognitionChime();
        }
      }
    }
  };

  const handleManualSpeak = () => {
    unlockAudio({ silentSpeech: false });
    if (currentGesture) speak(currentGesture.label, settings.voice, { tagId: currentGesture.id });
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
    previewVoice('Voxera voice output is active.', settings.voice);
  };

  const matchingVoicesCount = getMatchingVoicesCount(settings.voice.language);
  const resolvedVoice = getResolvedVoice(settings.voice.language, settings.voice.voiceURI);
  const shortVoiceName = resolvedVoice
    ? resolvedVoice.name.split(' - ')[0].slice(0, 22)
    : 'Default';
  const voicePitch = settings.voice.pitch ?? 1.0;
  const voiceSummary =
    settings.voice.volume === 0
      ? 'Muted (0%)'
      : `${shortVoiceName} · ${settings.voice.rate.toFixed(1)}×${
          Math.abs(voicePitch - 1.0) > 0.01 ? ` · P${voicePitch.toFixed(1)}` : ''
        }`;

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-md"
        >
          Skip to main content
        </a>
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
          activeView={activeView}
          onViewChange={setActiveView}
          onOpenVoiceSettings={openVoiceSettings}
          voiceRate={settings.voice.rate}
          voiceMuted={settings.voice.volume === 0}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-screen-xl flex-1 px-4 py-5 focus:outline-none md:px-6 md:py-6"
        >
          {!audioUnlocked && speechSupported && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-info/45 bg-info/10 px-3.5 py-2 text-xs text-foreground">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 shrink-0 text-info-text" />
                <span>
                  Click <strong>Enable Voice Audio</strong> (or anywhere on the page) to allow hands-free BLE &amp; Demo speech output.
                </span>
              </div>
              <button
                type="button"
                onClick={() => unlockAudio({ silentSpeech: true })}
                className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                Enable Voice Audio
              </button>
            </div>
          )}

          {activeView === 'speak' ? (
            <div key="view-speak" className="space-y-4 motion-safe:animate-dashboard-enter">
              {!isBleSupported && !bleNoticeDismissed && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/55 bg-warning/12 px-3.5 py-2.5 text-xs text-warning-foreground"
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
                    className="inline-flex min-h-[44px] items-center px-2 font-medium underline underline-offset-2 hover:opacity-80"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {deviceStatus.connectionError && !deviceStatus.connected && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-urgent/45 bg-urgent/10 px-3.5 py-2.5 text-xs text-urgent-text"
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
                        className="inline-flex min-h-[44px] items-center gap-1 px-2 font-semibold underline underline-offset-2 hover:opacity-80"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Reconnect</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveView('diagnostics')}
                      className="inline-flex min-h-[44px] items-center px-2 font-medium underline underline-offset-2 hover:opacity-80"
                    >
                      Diagnostics
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_420px]">
                {/* Primary Communication Stage, Sentence Composer & History */}
                <div className="min-w-0 space-y-4">
                  <TranslationDisplay
                    gesture={currentGesture}
                    speechStatus={speechStatus}
                    isSpeaking={isSpeaking}
                    isLoadingSpeech={isLoadingSpeech}
                    lastSpokenAttempt={lastSpokenAttempt}
                    lastConfirmedAttempt={lastConfirmedAttempt}
                    lastSpokenText={lastSpokenText}
                    speechError={speechError}
                    onClearSpeechError={clearSpeechError}
                    speechSupported={speechSupported}
                    showConfidence={settings.showConfidence}
                    deviceConnected={deviceStatus.connected}
                    voiceSummary={voiceSummary}
                    onOpenVoiceSettings={openVoiceSettings}
                    onSpeak={handleManualSpeak}
                    onStop={stop}
                  />

                  {settings.phraseBuilderMode && (
                    <PhraseBuilder
                      words={phraseWords}
                      speechStatus={speechStatus}
                      isSpeaking={isSpeaking}
                      isLoadingSpeech={isLoadingSpeech}
                      lastSpokenAttempt={lastSpokenAttempt}
                      lastConfirmedAttempt={lastConfirmedAttempt}
                      speechSupported={speechSupported}
                      customPhrases={customPhrases}
                      onSpeak={handlePhraseSpeak}
                      onStop={stop}
                      onBackspace={backspacePhrase}
                      onClear={clearPhrase}
                      onAppendWord={appendPhraseWord}
                      onSaveCustomPhrase={addPhrase}
                    />
                  )}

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

                  <TranslationHistory
                    history={history}
                    onClear={clearHistory}
                    onReplay={speechSupported ? handleReplay : undefined}
                    showConfidence={settings.showConfidence}
                  />
                </div>

                {/* Right: Interactive Phrase Deck */}
                <div className="min-w-0">
                  <QuickPhrases
                    onSelectPhrase={handleManualPhrase}
                    onAppendToComposer={appendPhraseWord}
                    activePhraseLabel={currentGesture?.label ?? null}
                    customPhrases={customPhrases}
                    favouriteIds={favouriteIds}
                    isFavourite={isFavourite}
                    onToggleFavourite={toggleFavourite}
                    onAddCustomPhrase={addPhrase}
                    onEditCustomPhrase={editPhrase}
                    onDeleteCustomPhrase={deletePhrase}
                    lastDeleted={lastDeleted}
                    onUndoDelete={undoDelete}
                    onDismissUndo={dismissUndo}
                    storageNotice={storageNotice}
                    onDismissStorageNotice={dismissStorageNotice}
                  />
                </div>
              </div>
            </div>
          ) : activeView === 'gestures' ? (
            <div key="view-gestures" className="motion-safe:animate-dashboard-enter">
              <GestureLibrary
                onTestGesture={label => handleSimulate(label, 0.96, 24)}
                onJumpToSpeak={() => setActiveView('speak')}
              />
            </div>
          ) : (
            <div
              key="view-diagnostics"
              className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_390px] motion-safe:animate-dashboard-enter"
            >
              <div className="min-w-0 space-y-4">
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
                  <div className="rounded-lg border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">
                    Simulator controls are turned off in Voice Settings. Enable <strong>Simulator controls</strong> to preview mock glove gestures.
                  </div>
                )}

                <TranslationDisplay
                  compact
                  gesture={currentGesture}
                  speechStatus={speechStatus}
                  isSpeaking={isSpeaking}
                  isLoadingSpeech={isLoadingSpeech}
                  lastSpokenAttempt={lastSpokenAttempt}
                  lastConfirmedAttempt={lastConfirmedAttempt}
                  lastSpokenText={lastSpokenText}
                  speechError={speechError}
                  onClearSpeechError={clearSpeechError}
                  speechSupported={speechSupported}
                  showConfidence={settings.showConfidence}
                  deviceConnected={deviceStatus.connected}
                  voiceSummary={voiceSummary}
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
                  onOpenVoiceSettings={openVoiceSettings}
                  isBleSupported={isBleSupported}
                  bleSupportReason={bleSupportReason}
                />
              </div>

              <aside
                aria-label="Device status and flex sensor telemetry"
                className="min-w-0 lg:sticky lg:top-20 lg:self-start"
              >
                <div className="rounded-lg border border-border bg-card p-4 shadow-xs sm:p-5">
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

        <VoiceSettingsDrawer
          open={voiceDrawerOpen}
          onOpenChange={setVoiceDrawerOpen}
          returnFocusRef={voiceOpenerRef}
          settings={settings}
          speechSupported={speechSupported}
          speechStatus={speechStatus}
          speechError={speechError}
          isPreviewing={Boolean(lastSpokenAttempt?.isPreview)}
          availableVoices={availableVoices}
          voicesLoaded={voicesLoaded}
          hasAnyVoices={hasAnyVoices}
          matchingVoicesCount={matchingVoicesCount}
          onUpdateVoice={updateVoiceSettings}
          onUpdateApp={updateSettings}
          onTestVoice={handleTestVoice}
          onStopVoice={stop}
          onClearSpeechError={clearSpeechError}
        />

        <TeamFooter />
      </div>
    </TooltipProvider>
  );
}
