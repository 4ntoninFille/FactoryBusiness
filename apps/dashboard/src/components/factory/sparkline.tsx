/** Tendance 30 jours en un trait. Noir si ça monte, gris si ça baisse. */
export function Sparkline({
  values,
  width = 110,
  height = 26,
  label,
}: {
  values: number[];
  width?: number;
  height?: number;
  label?: string;
}) {
  // Moyenne glissante sur 7 jours : la courbe dit la tendance, pas le bruit du jour.
  const smooth = values.map((_, i) => {
    const window = values.slice(Math.max(0, i - 6), i + 1);
    return window.reduce((a, b) => a + b, 0) / window.length;
  });
  const max = Math.max(...smooth, 1);
  const min = Math.min(...smooth, 0);
  const span = max - min || 1;
  const step = width / Math.max(smooth.length - 1, 1);
  const pad = 3;
  const points = smooth.map(
    (v, i) =>
      `${(i * step).toFixed(1)} ${(pad + (1 - (v - min) / span) * (height - pad * 2)).toFixed(1)}`,
  );
  const half = Math.floor(smooth.length / 2);
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
  const rising = avg(smooth.slice(half)) >= avg(smooth.slice(0, half));
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path
        d={`M${points.join(' L')}`}
        stroke={rising ? 'var(--foreground)' : '#a3a3a3'}
        strokeWidth={1.6}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
