'use client';

import type {
  Expense,
  ExpenseCategory,
  Order,
  OrderStatus,
  Page,
  SiteChange,
} from '@factory/contracts';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ExternalLink, type LucideIcon, GitPullRequest, ShoppingBag, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconTile } from '@/components/factory/icon-tile';
import { Pill, type Tone } from '@/components/factory/status-badge';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { queryKeys } from '@/lib/queries';
import { cn } from '@/lib/utils';

const dateTime = (iso: string) =>
  formatDate(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

interface Column<T> {
  header: string;
  numeric?: boolean;
  className?: string;
  cell: (row: T) => ReactNode;
}

/** Liste paginée par curseur (« Voir plus »), avec chargement et état vide. */
function PagedTable<T extends { id: string }>({
  queryKey,
  fetchPage,
  columns,
  empty,
  rowClassName,
}: {
  queryKey: readonly unknown[];
  fetchPage: (cursor?: string) => Promise<Page<T>>;
  columns: Column<T>[];
  empty: { icon: LucideIcon; title: string; description: string };
  rowClassName?: (row: T) => string | undefined;
}) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const rows = query.data?.pages.flatMap((p) => p.items) ?? [];

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-3 rounded-[14px] border border-border p-4">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
    );
  }
  if (query.isError) {
    return <p className="text-sm text-danger">Chargement impossible : {query.error.message}</p>;
  }
  if (rows.length === 0) {
    return (
      <Empty className="rounded-[14px] border border-dashed border-[#d4d4d4]">
        <EmptyHeader>
          <EmptyMedia>
            <IconTile icon={empty.icon} size="lg" />
          </EmptyMedia>
          <EmptyTitle className="text-[15px]">{empty.title}</EmptyTitle>
          <EmptyDescription>{empty.description}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-[14px] border border-border">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-[13px]">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.header}
                  scope="col"
                  className={cn(
                    'border-b border-line bg-subtle px-4 py-3 text-xs font-medium text-muted-foreground',
                    c.numeric ? 'text-right' : 'text-left',
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id} className={rowClassName?.(row)}>
                {columns.map((c) => (
                  <td
                    key={c.header}
                    className={cn(
                      'px-4 py-3',
                      i < rows.length - 1 && 'border-b border-line',
                      c.numeric && 'text-right',
                      c.className,
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {query.hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          onClick={() => query.fetchNextPage()}
          disabled={query.isFetchingNextPage}
        >
          {query.isFetchingNextPage ? 'Chargement…' : 'Voir plus'}
        </Button>
      )}
    </div>
  );
}

const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  NEEDS_ATTENTION: { label: 'À traiter', tone: 'danger' },
  PAID: { label: 'Payée', tone: 'plain' },
  IN_PRODUCTION: { label: 'En fabrication', tone: 'plain' },
  SHIPPED: { label: 'Expédiée', tone: 'plain' },
  DELIVERED: { label: 'Livrée', tone: 'plain' },
  CANCELLED: { label: 'Annulée', tone: 'neutral' },
  REFUNDED: { label: 'Remboursée', tone: 'neutral' },
};

export function OrdersList({ businessId }: { businessId: string }) {
  return (
    <PagedTable<Order>
      queryKey={queryKeys.orders(businessId)}
      fetchPage={(cursor) => api.orders(businessId, cursor)}
      empty={{
        icon: ShoppingBag,
        title: 'Aucune commande',
        description: 'Les commandes de cette boutique arriveront ici.',
      }}
      rowClassName={(o) => (o.status === 'NEEDS_ATTENTION' ? 'bg-danger-soft/40' : undefined)}
      columns={[
        { header: 'Commande', cell: (o) => <span className="font-mono">{o.reference}</span> },
        {
          header: 'Client',
          cell: (o) => (
            <span>
              {o.customerName}
              {o.attentionNote && (
                <span className="block text-xs text-danger">{o.attentionNote}</span>
              )}
            </span>
          ),
        },
        {
          header: 'Date',
          cell: (o) => <span className="text-muted-foreground">{dateTime(o.placedAt)}</span>,
        },
        {
          header: 'Statut',
          cell: (o) => (
            <Pill tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Pill>
          ),
        },
        {
          header: 'Montant',
          numeric: true,
          cell: (o) => <span className="font-mono">{formatMoney(o.total, { cents: true })}</span>,
        },
      ]}
    />
  );
}

const CATEGORY: Record<ExpenseCategory, string> = {
  ADS: 'Publicité',
  AI: 'IA',
  MANUFACTURING: 'Fabrication',
  DOMAIN: 'Domaine',
  HOSTING: 'Hébergement',
  PAYMENT_FEES: 'Frais de paiement',
  OTHER: 'Autre',
};

export function ExpensesList({ businessId }: { businessId: string }) {
  return (
    <PagedTable<Expense>
      queryKey={queryKeys.expenses(businessId)}
      fetchPage={(cursor) => api.expenses(businessId, cursor)}
      empty={{
        icon: Wallet,
        title: 'Aucune dépense',
        description: 'Chaque dépense de la boutique, rattachée à elle, apparaîtra ici.',
      }}
      rowClassName={(e) => (e.status === 'PENDING_APPROVAL' ? 'bg-warning-soft/50' : undefined)}
      columns={[
        {
          header: 'Date',
          cell: (e) => <span className="text-muted-foreground">{dateTime(e.incurredAt)}</span>,
        },
        { header: 'Libellé', cell: (e) => e.label },
        { header: 'Catégorie', cell: (e) => CATEGORY[e.category] },
        {
          header: 'Fournisseur',
          cell: (e) => <span className="font-mono text-xs">{e.provider}</span>,
        },
        {
          header: 'Statut',
          cell: (e) =>
            e.status === 'PENDING_APPROVAL' ? (
              <Pill tone="warning">À valider</Pill>
            ) : e.status === 'REJECTED' ? (
              <Pill tone="neutral">Refusée</Pill>
            ) : (
              <Pill tone="plain">Engagée</Pill>
            ),
        },
        {
          header: 'Montant',
          numeric: true,
          cell: (e) => <span className="font-mono">{formatMoney(e.amount, { cents: true })}</span>,
        },
      ]}
    />
  );
}

const CHANGE_STATUS: Record<SiteChange['status'], { label: string; tone: Tone }> = {
  OPEN: { label: 'À relire', tone: 'warning' },
  MERGED: { label: 'Mergée', tone: 'plain' },
  CLOSED: { label: 'Fermée', tone: 'neutral' },
};

export function SiteChangesList({ businessId }: { businessId: string }) {
  return (
    <PagedTable<SiteChange>
      queryKey={queryKeys.siteChanges(businessId)}
      fetchPage={(cursor) => api.siteChanges(businessId, cursor)}
      empty={{
        icon: GitPullRequest,
        title: 'Aucune évolution',
        description: 'Chaque évolution du site passe par une PR sur le repo de la boutique.',
      }}
      columns={[
        { header: 'PR', cell: (c) => <span className="font-mono">#{c.number}</span> },
        { header: 'Évolution', cell: (c) => c.title },
        {
          header: 'Ouverte',
          cell: (c) => <span className="text-muted-foreground">{dateTime(c.openedAt)}</span>,
        },
        {
          header: 'Statut',
          cell: (c) => (
            <Pill tone={CHANGE_STATUS[c.status].tone}>{CHANGE_STATUS[c.status].label}</Pill>
          ),
        },
        {
          header: 'Lien',
          numeric: true,
          cell: (c) =>
            c.url ? (
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
              >
                {c.status === 'OPEN' ? 'Relire' : 'Voir'}
                <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
              </a>
            ) : (
              '—'
            ),
        },
      ]}
    />
  );
}
