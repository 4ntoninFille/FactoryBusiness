import { cn } from '@/lib/utils';

/**
 * Illustration SVG d'une boutique. Affichée via <img> (data URI) : le SVG généré n'est jamais
 * injecté dans le DOM, donc aucun script qu'il contiendrait ne peut s'exécuter.
 */
export function BusinessIllustration({
  svg,
  name,
  size = 40,
  className,
}: {
  svg: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center bg-tile', className)}
      style={{ width: size, height: size, borderRadius: Math.round(size / 4) }}
    >
      {svg ? (
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
          alt=""
          width={Math.round(size * 0.85)}
          height={Math.round(size * 0.85)}
        />
      ) : (
        <span className="text-sm font-semibold text-muted-foreground">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}
