export function TeamFooter() {
  return (
    <footer
      aria-label="Project credits and maintainer"
      className="mt-8 border-t border-border bg-card/70"
    >
      <div className="mx-auto flex max-w-screen-xl flex-col gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6">
        <div className="space-y-0.5">
          <p className="font-heading text-sm font-bold text-foreground">
            Voxera SignSpeak
          </p>
          <p className="leading-relaxed">
            Developed collaboratively as a first-year assistive engineering project.
          </p>
        </div>

        <div className="space-y-0.5 sm:text-right">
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
          <p>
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
    </footer>
  );
}
