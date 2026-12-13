'use client';

import type { BusinessSummary } from '@factory/contracts';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BusinessIllustration } from '@/components/factory/illustration';
import { Sparkline } from '@/components/factory/sparkline';
import { BusinessStatusBadge } from '@/components/factory/status-badge';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { rowAction } from './row-action';

const mono = 'font-mono text-[13px] tabular-nums';

const columns: ColumnDef<BusinessSummary>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Boutique',
    meta: { width: '30%' },
    cell: ({ row: { original: b } }) => (
      <div className="flex items-center gap-3">
        <BusinessIllustration svg={b.illustrationSvg} name={b.name} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{b.name}</span>
          {b.tagline && (
            <span className="block truncate text-xs text-muted-foreground">{b.tagline}</span>
          )}
        </span>
      </div>
    ),
  },
  {
    id: 'status',
    accessorFn: (b) => (b.attention ? 0 : 1),
    header: 'Statut',
    meta: { width: '15%' },
    cell: ({ row: { original: b } }) => (
      <BusinessStatusBadge status={b.status} attention={b.attention} quiet />
    ),
  },
  {
    id: 'trend',
    header: 'Tendance 30 j',
    enableSorting: false,
    meta: { width: '17%' },
    cell: ({ row: { original: b } }) =>
      b.orders30d === 0 ? (
        <span className="text-xs text-muted-foreground">pas encore de ventes</span>
      ) : (
        <Sparkline values={b.trend30d} label={`Ventes de ${b.name} sur 30 jours`} />
      ),
  },
  {
    id: 'revenue',
    accessorFn: (b) => b.revenue30d.cents,
    header: 'CA',
    meta: { width: '12%', numeric: true },
    cell: ({ row: { original: b } }) => (
      <span className={mono}>{formatMoney(b.revenue30d, { cents: false })}</span>
    ),
  },
  {
    id: 'net',
    accessorFn: (b) => b.net30d.cents,
    header: 'Résultat',
    meta: { width: '12%', numeric: true },
    cell: ({ row: { original: b } }) => (
      <span
        className={cn(
          mono,
          b.net30d.cents > 0 && 'text-success',
          b.net30d.cents < 0 && 'text-danger',
        )}
      >
        {formatMoney(b.net30d, { signed: true, cents: false })}
      </span>
    ),
  },
  {
    id: 'orders',
    accessorKey: 'orders30d',
    header: 'Cmd',
    meta: { width: '6%', numeric: true },
    cell: ({ getValue }) => <span className={mono}>{getValue<number>()}</span>,
  },
  {
    id: 'action',
    header: () => <span className="sr-only">Action</span>,
    enableSorting: false,
    meta: { width: '8%', numeric: true },
    cell: ({ row: { original: b } }) => {
      const action = rowAction(b);
      return (
        <Link
          href={action.href}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'text-[13px] underline-offset-4 hover:underline',
            action.strong && 'font-semibold',
          )}
        >
          {action.label}
        </Link>
      );
    },
  },
];

interface ColumnMeta {
  width?: string;
  numeric?: boolean;
}

/** Tableau du portefeuille (shadcn Data Table sur TanStack Table) : tri par colonne, ligne cliquable. */
export function BusinessesTable({ businesses }: { businesses: BusinessSummary[] }) {
  const router = useRouter();
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useReactTable({
    data: businesses,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    sortDescFirst: true,
  });

  return (
    <div className="overflow-x-auto rounded-[14px] border border-border">
      <table className="w-full min-w-[760px] table-fixed border-separate border-spacing-0">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const meta = (header.column.columnDef.meta ?? {}) as ColumnMeta;
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    scope="col"
                    style={{ width: meta.width }}
                    aria-sort={
                      sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined
                    }
                    className={cn(
                      'border-b border-line bg-subtle px-4 py-3 text-xs font-medium text-muted-foreground',
                      meta.numeric ? 'text-right' : 'text-left',
                    )}
                  >
                    {header.column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={cn(
                          'inline-flex items-center gap-1 rounded hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none',
                          sorted && 'text-foreground',
                        )}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sorted === 'asc' && <ArrowUp className="size-3" aria-hidden />}
                        {sorted === 'desc' && <ArrowDown className="size-3" aria-hidden />}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row, index, rows) => (
            <motion.tr
              key={row.id}
              layout="position"
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              onClick={() => router.push(`/boutiques/${row.original.id}`)}
              className="cursor-pointer transition-colors hover:bg-subtle"
            >
              {row.getVisibleCells().map((cell) => {
                const meta = (cell.column.columnDef.meta ?? {}) as ColumnMeta;
                const Tag = cell.column.id === 'name' ? 'th' : 'td';
                return (
                  <Tag
                    key={cell.id}
                    scope={Tag === 'th' ? 'row' : undefined}
                    className={cn(
                      'px-4 py-3 text-left font-normal',
                      index < rows.length - 1 && 'border-b border-line',
                      meta.numeric && 'text-right',
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Tag>
                );
              })}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
