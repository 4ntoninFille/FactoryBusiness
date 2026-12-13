import {
  Bell,
  GitPullRequest,
  KeyRound,
  LayoutGrid,
  MessageCircle,
  ShoppingBag,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { WorkspaceSummary } from '@factory/contracts';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Raccourci clavier de la palette (séquence "G x"). */
  shortcut?: string;
  badge?: (summary: WorkspaceSummary) => number;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: 'Piloter',
    items: [
      { id: 'portefeuille', label: 'Portefeuille', href: '/', icon: LayoutGrid, shortcut: 'G P' },
      { id: 'idee', label: 'Lancer une idée', href: '/idee', icon: MessageCircle, shortcut: 'G I' },
      {
        id: 'validations',
        label: 'Validations',
        href: '/validations',
        icon: GitPullRequest,
        shortcut: 'G V',
        badge: (s) => s.openSiteChanges,
      },
    ],
  },
  {
    label: 'Opérer',
    items: [
      {
        id: 'commandes',
        label: 'Commandes',
        href: '/commandes',
        icon: ShoppingBag,
        shortcut: 'G C',
        badge: (s) => s.ordersNeedingAttention,
      },
      { id: 'budget', label: 'Budget et dépenses', href: '/budget', icon: Wallet, shortcut: 'G B' },
      {
        id: 'notifications',
        label: 'Notifications',
        href: '/notifications',
        icon: Bell,
        shortcut: 'G N',
        badge: (s) => s.unreadNotifications,
      },
    ],
  },
  {
    label: 'Réglages',
    items: [
      {
        id: 'reglages',
        label: 'Fournisseurs et clés',
        href: '/reglages',
        icon: KeyRound,
        shortcut: 'G R',
      },
    ],
  },
];

export const NAV_ITEMS = NAV.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label })),
);

/** Entrée de navigation active pour un chemin (le détail d'une boutique relève du portefeuille). */
export function activeNav(pathname: string) {
  if (pathname === '/' || pathname.startsWith('/boutiques')) return NAV_ITEMS[0]!;
  return NAV_ITEMS.find((item) => item.href !== '/' && pathname.startsWith(item.href)) ?? null;
}
