import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Icône toujours noire sur tuile gris clair ; le rouge est réservé à l'arrêt d'urgence. */
export function IconTile({
  icon: Icon,
  tone = 'neutral',
  size = 'md',
  className,
}: {
  icon: LucideIcon;
  tone?: 'neutral' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        size === 'sm' && 'size-7 rounded-lg',
        size === 'md' && 'size-10 rounded-[10px]',
        size === 'lg' && 'size-12 rounded-xl',
        tone === 'neutral' ? 'bg-sidebar text-foreground' : 'bg-danger-soft text-danger',
        className,
      )}
    >
      <Icon className={size === 'sm' ? 'size-4' : 'size-[18px]'} strokeWidth={1.75} aria-hidden />
    </span>
  );
}
