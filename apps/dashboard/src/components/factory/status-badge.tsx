import type { Attention, BusinessStatus } from '@factory/contracts';
import { cn } from '@/lib/utils';

export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'outline' | 'plain';

const TONES: Record<Tone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-muted text-[#404040]',
  outline: 'border border-input text-[#404040]',
  plain: 'px-0 text-foreground',
};

export function Pill({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] items-center gap-1.5 rounded-full px-[9px] text-xs font-normal whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS: Record<BusinessStatus, { label: string; tone: Tone }> = {
  LIVE: { label: 'En ligne', tone: 'success' },
  BUILDING: { label: 'En construction', tone: 'outline' },
  PAUSED: { label: 'En pause', tone: 'neutral' },
  DRAFT: { label: 'Brouillon', tone: 'outline' },
  ARCHIVED: { label: 'Archivée', tone: 'neutral' },
};

const ATTENTION: Record<Attention['kind'], (count: number) => string> = {
  site_change: (n) => (n > 1 ? `${n} PR à relire` : 'PR à relire'),
  expense_approval: () => 'Dépense à valider',
  order: (n) => (n > 1 ? `${n} commandes bloquées` : 'Commande bloquée'),
};

export const attentionLabel = (attention: Attention) => ATTENTION[attention.kind](attention.count);
export const statusLabel = (status: BusinessStatus) => STATUS[status].label;

/**
 * Statut d'une boutique. Seules les lignes qui demandent l'attention prennent de la couleur ;
 * une boutique qui tourne reste neutre (variante `quiet`).
 */
export function BusinessStatusBadge({
  status,
  attention,
  quiet = false,
}: {
  status: BusinessStatus;
  attention?: Attention | null;
  quiet?: boolean;
}) {
  if (attention) {
    return (
      <Pill tone={attention.kind === 'order' ? 'danger' : 'warning'}>
        {attentionLabel(attention)}
      </Pill>
    );
  }
  const { label, tone } = STATUS[status];
  return <Pill tone={quiet && status === 'LIVE' ? 'plain' : tone}>{label}</Pill>;
}
