import type { RefObject } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X, SlidersHorizontal } from 'lucide-react';
import { Button } from '../ui/Button';
import { VoiceSettingsPanel } from './VoiceSettings';
import type { AppSettings, SpeechStatus } from '../../types';

interface VoiceSettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  settings: AppSettings;
  speechSupported?: boolean;
  speechStatus?: SpeechStatus;
  speechError?: string | null;
  isPreviewing?: boolean;
  availableVoices: SpeechSynthesisVoice[];
  voicesLoaded?: boolean;
  hasAnyVoices: boolean;
  matchingVoicesCount: number;
  onUpdateVoice: (patch: Partial<AppSettings['voice']>) => void;
  onUpdateApp: (patch: Partial<AppSettings>) => void;
  onTestVoice?: () => void;
  onStopVoice?: () => void;
  onClearSpeechError?: () => void;
}

export function VoiceSettingsDrawer({
  open,
  onOpenChange,
  returnFocusRef,
  settings,
  speechSupported = true,
  speechStatus = 'idle',
  speechError = null,
  isPreviewing = false,
  availableVoices,
  voicesLoaded = true,
  hasAnyVoices,
  matchingVoicesCount,
  onUpdateVoice,
  onUpdateApp,
  onTestVoice,
  onStopVoice,
  onClearSpeechError,
}: VoiceSettingsDrawerProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/25 backdrop-blur-[1px] motion-safe:data-[state=open]:animate-dialog-overlay" />
        <DialogPrimitive.Content
          aria-modal="true"
          onCloseAutoFocus={event => {
            const target = returnFocusRef?.current;
            if (target?.isConnected) {
              event.preventDefault();
              target.focus();
            }
          }}
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card shadow-md focus:outline-none motion-safe:data-[state=open]:animate-drawer-in"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-primary-text">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <DialogPrimitive.Title className="font-heading text-base font-bold tracking-tight text-foreground">
                  Voice &amp; Preferences
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-xs text-muted-foreground">
                  Web Speech API voice, speed, pitch, volume, and workspace options.
                </DialogPrimitive.Description>
              </div>
            </div>

            <DialogPrimitive.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close voice settings"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 scrollbar-thin">
            <VoiceSettingsPanel
              settings={settings}
              speechSupported={speechSupported}
              speechStatus={speechStatus}
              speechError={speechError}
              isPreviewing={isPreviewing}
              availableVoices={availableVoices}
              voicesLoaded={voicesLoaded}
              hasAnyVoices={hasAnyVoices}
              matchingVoicesCount={matchingVoicesCount}
              onUpdateVoice={onUpdateVoice}
              onUpdateApp={onUpdateApp}
              onTestVoice={onTestVoice}
              onStopVoice={onStopVoice}
              onClearSpeechError={onClearSpeechError}
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
