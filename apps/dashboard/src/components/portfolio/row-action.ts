import type { BusinessSummary } from '@factory/contracts';

/** L'action proposée en bout de ligne dépend de ce qui attend l'opérateur. */
export function rowAction(business: BusinessSummary): {
  label: string;
  href: string;
  strong: boolean;
} {
  const base = `/boutiques/${business.id}`;
  switch (business.attention?.kind) {
    case 'site_change':
      return { label: 'Relire', href: `${base}?onglet=evolutions`, strong: true };
    case 'expense_approval':
      return { label: 'Décider', href: `${base}?onglet=depenses`, strong: true };
    case 'order':
      return { label: 'Traiter', href: `${base}?onglet=commandes`, strong: true };
    default:
      return { label: 'Ouvrir', href: base, strong: false };
  }
}
