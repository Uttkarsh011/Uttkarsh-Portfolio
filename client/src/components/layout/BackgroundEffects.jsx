/**
 * Ambient dark futuristic background layer with subtle grid pattern,
 * soft lime-green radial glow, and minimal non-distracting accents.
 */
export default function BackgroundEffects() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--color-bg-main)]"
    >
      {/* Subtle architectural grid */}
      <div className="portfolio-grid-pattern absolute inset-0" />

      {/* Soft top ambient lime glow */}
      <div
        className="absolute -top-44 left-1/2 h-[38rem] w-[min(70rem,130vw)] -translate-x-1/2 rounded-full opacity-70 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, var(--color-glow-primary) 0%, var(--color-glow-mid) 45%, transparent 72%)',
        }}
      />

      {/* Secondary lower ambient tint */}
      <div
        className="absolute right-[-12%] bottom-[-18%] h-[30rem] w-[30rem] rounded-full opacity-60 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, var(--color-glow-secondary) 0%, transparent 70%)',
        }}
      />

      {/* Soft vertical depth gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, var(--color-veil-mid) 55%, var(--color-veil-end) 100%)',
        }}
      />
    </div>
  );
}
