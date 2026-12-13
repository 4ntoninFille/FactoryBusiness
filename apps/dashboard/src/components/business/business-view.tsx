'use client';

import type { BusinessDetail } from '@factory/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { BusinessIllustration } from '@/components/factory/illustration';
import { BusinessStatusBadge } from '@/components/factory/status-badge';
import { usePageHeader } from '@/components/shell/page-header';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';
import { queryKeys, useBusiness } from '@/lib/queries';
import { BusinessOverview } from './business-overview';
import { ExpensesList, OrdersList, SiteChangesList } from './business-lists';

const TABS = ['apercu', 'commandes', 'depenses', 'evolutions', 'reglages'] as const;
type Tab = (typeof TABS)[number];

export function BusinessView({ id }: { id: string }) {
  const business = useBusiness(id);
  usePageHeader('Portefeuille', business.data?.name);

  if (business.isPending) return <BusinessSkeleton />;
  if (business.isError) {
    const notFound =
      business.error instanceof ApiError &&
      (business.error.status === 404 || business.error.status === 400);
    return (
      <Empty className="min-h-[420px] rounded-[14px] border border-dashed border-[#d4d4d4]">
        <EmptyHeader>
          <EmptyTitle>{notFound ? 'Boutique introuvable' : 'Chargement impossible'}</EmptyTitle>
          <EmptyDescription>
            {notFound
              ? "Elle n'existe pas ou n'appartient pas à ce workspace."
              : business.error.message}
          </EmptyDescription>
        </EmptyHeader>
        <Button variant="outline" render={<Link href="/" />} nativeButton={false}>
          Retour au portefeuille
        </Button>
      </Empty>
    );
  }
  return <BusinessLoaded business={business.data} />;
}

function BusinessLoaded({ business }: { business: BusinessDetail }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const requested = params.get('onglet');
  const tab: Tab = TABS.includes(requested as Tab) ? (requested as Tab) : 'apercu';
  const queryClient = useQueryClient();

  const setTab = (value: Tab) => {
    const next = new URLSearchParams(params);
    if (value === 'apercu') next.delete('onglet');
    else next.set('onglet', value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const pause = useMutation({
    mutationFn: (status: 'LIVE' | 'PAUSED') => api.updateBusinessStatus(business.id, { status }),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.business(business.id), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio });
      toast.success(
        updated.status === 'PAUSED'
          ? `${updated.name} est en pause`
          : `${updated.name} est relancée`,
      );
    },
    onError: (error) => toast.error(error.message),
  });

  const canToggle = business.status === 'LIVE' || business.status === 'PAUSED';
  const subtitle = [
    business.description ?? business.tagline,
    business.launchedAt ? `lancée le ${formatDate(business.launchedAt)}` : 'pas encore lancée',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1 self-start text-[13px] text-muted-foreground no-underline hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden />
        Portefeuille
      </Link>

      <div className="flex flex-wrap items-center gap-4">
        <BusinessIllustration svg={business.illustrationSvg} name={business.name} size={56} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[26px] font-bold tracking-[-0.02em]">{business.name}</h1>
            <BusinessStatusBadge status={business.status} attention={business.attention} />
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {business.domain && (
            <Button
              variant="outline"
              render={<a href={`https://${business.domain}`} target="_blank" rel="noreferrer" />}
              nativeButton={false}
            >
              Voir le site
              <ArrowUpRight />
            </Button>
          )}
          {canToggle && (
            <Button
              variant="outline"
              disabled={pause.isPending}
              onClick={() => pause.mutate(business.status === 'LIVE' ? 'PAUSED' : 'LIVE')}
            >
              {business.status === 'LIVE' ? <Pause /> : <Play />}
              {business.status === 'LIVE' ? 'Mettre en pause' : 'Relancer'}
            </Button>
          )}
          <Button render={<Link href={`/idee?boutique=${business.id}`} />} nativeButton={false}>
            Demander une évolution
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="gap-5">
        <TabsList
          variant="line"
          className="h-auto w-full justify-start gap-6 overflow-x-auto border-b border-border p-0 [scrollbar-width:none]"
        >
          <Trigger value="apercu">Vue d&apos;ensemble</Trigger>
          <Trigger value="commandes">Commandes · {business.counts.orders}</Trigger>
          <Trigger value="depenses">Dépenses</Trigger>
          <Trigger value="evolutions">Évolutions du site</Trigger>
          <Trigger value="reglages">Réglages</Trigger>
        </TabsList>
        <TabsContent value="apercu">
          <BusinessOverview business={business} />
        </TabsContent>
        <TabsContent value="commandes">
          <OrdersList businessId={business.id} />
        </TabsContent>
        <TabsContent value="depenses">
          <ExpensesList businessId={business.id} />
        </TabsContent>
        <TabsContent value="evolutions">
          <SiteChangesList businessId={business.id} />
        </TabsContent>
        <TabsContent value="reglages">
          <BusinessSettings business={business} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Trigger({ value, children }: { value: Tab; children: React.ReactNode }) {
  return (
    <TabsTrigger
      value={value}
      className="h-auto flex-none rounded-none px-0 pt-0 pb-2.5 text-sm font-normal text-muted-foreground data-active:font-medium data-active:text-foreground group-data-horizontal/tabs:after:bottom-[-1px]"
    >
      {children}
    </TabsTrigger>
  );
}

function BusinessSettings({ business }: { business: BusinessDetail }) {
  const rows: [string, string][] = [
    ['Nom', business.name],
    ['Identifiant', business.slug],
    ['Domaine', business.domain ?? '—'],
    ['Repo', business.repoFullName ?? '—'],
    ['Plafond de dépense par jour', formatMoney(business.dailyBudgetCap, { cents: false })],
    ['Validation humaine au-delà de', formatMoney(business.approvalThreshold, { cents: false })],
  ];
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <dl className="flex flex-col rounded-[14px] border border-border text-[13px]">
        {rows.map(([label, value], i) => (
          <div
            key={label}
            className={`flex justify-between gap-4 px-5 py-3 ${i < rows.length - 1 ? 'border-b border-line' : ''}`}
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-mono text-xs">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        Les plafonds et seuils se régleront depuis l&apos;écran Budget et dépenses.
      </p>
    </div>
  );
}

function BusinessSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <Skeleton className="h-3.5 w-24" />
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-[14px]" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-3 w-80" />
        </div>
      </div>
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-[92px] w-full rounded-[14px]" />
      <Skeleton className="h-[300px] w-full rounded-[14px]" />
    </div>
  );
}
