import { EMAIL, SOCIAL_LINKS } from "@/lib/constants";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-canvas">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-14 px-6 pb-14 sm:px-12 lg:px-32">
        <div className="border border-hairline bg-canvas p-8">
          <div className="flex flex-col gap-3.5">
            <span className="text-mono-label text-ink-muted">GET IN TOUCH</span>
            <a
              href={`mailto:${EMAIL}`}
              className="text-display-card w-fit text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
            >
              {EMAIL}
            </a>
            <div className="flex flex-wrap items-center gap-5 pt-1">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-mono-label text-ink transition-opacity hover:opacity-70"
                >
                  {link.label.toUpperCase()} ↗
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3">
          <span className="text-mono-label text-ink-muted">
            © {year} ALBERTO VILDOSOLA · MADE IN SEATTLE, WA
          </span>
        </div>
      </div>
    </footer>
  );
}
