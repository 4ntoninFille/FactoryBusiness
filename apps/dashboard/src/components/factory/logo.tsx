/** Marque Atelier : quatre pastilles, une par couleur d'illustration. */
export function Logo({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <rect width="48" height="48" rx="12" fill="var(--foreground)" />
      <circle cx="17" cy="17" r="5" fill="var(--illu-coral)" />
      <circle cx="31" cy="17" r="5" fill="var(--illu-blue)" />
      <circle cx="17" cy="31" r="5" fill="var(--illu-green)" />
      <circle cx="31" cy="31" r="5" fill="var(--illu-amber)" />
    </svg>
  );
}
