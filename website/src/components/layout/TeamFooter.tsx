import { Users } from 'lucide-react';
import { Badge } from '../ui/Badge';

export function TeamFooter() {
  return (
    <footer
      aria-label="Project credits and maintainer"
      className="mt-6 border-t border-border bg-card/60"
    >
      <div className="mx-auto max-w-screen-xl px-4 py-5 md:px-6">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-sm font-bold text-foreground">
                  Voxera Team
                </h2>
                <Badge variant="outline">SignSpeak</Badge>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Voxera was developed collaboratively as a first-year engineering project.
              </p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground sm:text-right">
            <p>
              Maintained by{' '}
              <a
                href="https://github.com/Ishan-Somkuwar12/Voxera"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline-offset-2 hover:text-primary-text hover:underline"
              >
                Ishan Somkuwar
              </a>
            </p>
            <p className="mt-0.5 text-[11px]">
              ESP32 BLE + Web Bluetooth + Web Speech API ·{' '}
              <a
                href="/THIRD_PARTY_NOTICES.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:text-primary-text hover:underline"
              >
                Third-Party Notices
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
