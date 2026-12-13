'use client';

import { Plus, Store } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { IconTile } from '@/components/factory/icon-tile';
import { Segmented } from '@/components/factory/segmented';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe, usePortfolio } from '@/lib/queries';
import { BusinessCards } from './business-cards';
import { BusinessesTable } from './businesses-table';
import { PortfolioKpis, PortfolioKpisSkeleton } from './portfolio-kpis';

export function PortfolioView() {
  const me = useMe();
  const portfolio = usePortfolio();
  const [view, setView] = useState<'table' | 'cards'>('table');
  const businesses = portfolio.data?.businesses ?? [];

  return (
    <div className="flex flex-col gap-[26px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[13px] text-muted-foreground">{me.data?.workspace.name ?? ' '}</p>
          <h1 className="text-[30px] font-bold tracking-[-0.02em]">
            {me.data ? `Bonjour ${me.data.user.name}` : <Skeleton className="h-9 w-56" />}
          </h1>
        </div>
        <Button size="lg" render={<Link href="/idee" />} nativeButton={false}>
          <Plus />
          Lancer une boutique
        </Button>
      </div>

      {portfolio.isError ? (
        <Empty className="rounded-[14px] border border-dashed border-[#d4d4d4]">
          <EmptyHeader>
            <EmptyTitle>Le portefeuille n&apos;a pas pu être chargé</EmptyTitle>
            <EmptyDescription>{portfolio.error.message}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => portfolio.refetch()}>
              Réessayer
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          {portfolio.data ? (
            <PortfolioKpis overview={portfolio.data.overview} />
          ) : (
            <PortfolioKpisSkeleton />
          )}

          <section className="flex flex-col gap-3.5" aria-labelledby="boutiques">
            <div className="flex items-center justify-between">
              <h2 id="boutiques" className="text-[17px] font-semibold">
                Tes boutiques
              </h2>
              {businesses.length > 0 && (
                <Segmented
                  label="Affichage des boutiques"
                  value={view}
                  onValueChange={setView}
                  options={[
                    { value: 'table', label: 'Tableau' },
                    { value: 'cards', label: 'Cartes' },
                  ]}
                />
              )}
            </div>
            {portfolio.isPending ? (
              <div className="flex flex-col gap-3 rounded-[14px] border border-border p-4">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-[10px]" />
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-2.5 w-2/5" />
                      <Skeleton className="h-2.5 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : businesses.length === 0 ? (
              <Empty className="rounded-[14px] border border-dashed border-[#d4d4d4]">
                <EmptyHeader>
                  <EmptyMedia>
                    <IconTile icon={Store} size="lg" />
                  </EmptyMedia>
                  <EmptyTitle>Pas encore de boutique</EmptyTitle>
                  <EmptyDescription>
                    Décris une idée : l&apos;agent construit la boutique, toi tu valides.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : view === 'table' ? (
              <BusinessesTable businesses={businesses} />
            ) : (
              <BusinessCards businesses={businesses} />
            )}
          </section>
          {businesses.length > 0 && (
            <p className="text-[13px] text-muted-foreground">
              Seules les lignes qui demandent ton attention prennent de la couleur. Les boutiques
              qui tournent restent neutres.
            </p>
          )}
        </>
      )}
    </div>
  );
}
