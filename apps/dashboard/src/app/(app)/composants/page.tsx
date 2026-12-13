'use client';

import {
  GitPullRequest,
  KeyRound,
  LayoutGrid,
  MessageCircle,
  Pause,
  Settings,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Bar, BarChart, XAxis } from 'recharts';
import { toast } from 'sonner';
import { IconTile } from '@/components/factory/icon-tile';
import { Segmented } from '@/components/factory/segmented';
import { Meter, MoneyFlow, Stat } from '@/components/factory/stat';
import { Pill } from '@/components/factory/status-badge';
import { usePageHeader } from '@/components/shell/page-header';
import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';

const COLORS = [
  ['primary', 'bg-primary'],
  ['sidebar', 'bg-sidebar border border-input'],
  ['border', 'bg-border'],
  ['muted', 'bg-muted-foreground'],
  ['success', 'bg-success'],
  ['warning', 'bg-[#d99a00]'],
  ['danger', 'bg-danger'],
  ['tile', 'bg-tile'],
] as const;

const ICONS = [
  LayoutGrid,
  MessageCircle,
  GitPullRequest,
  ShoppingBag,
  Wallet,
  KeyRound,
  TrendingUp,
];

const sales = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1}`,
  sales: Math.round(120 + i * 6 + Math.sin(i / 2) * 30),
}));
const chartConfig = { sales: { label: 'Ventes', color: 'var(--chart-3)' } } satisfies ChartConfig;

function Board({
  title,
  tech,
  children,
  className,
}: {
  title: string;
  tech: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col gap-4 rounded-2xl border border-input bg-background p-6 ${className ?? ''}`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        <span className="font-mono text-[11px] text-muted-foreground">{tech}</span>
      </div>
      {children}
    </section>
  );
}

/** Planche de référence des composants du thème (non listée dans la navigation). */
export default function ComponentsPage() {
  usePageHeader('Référence', 'Composants');
  const [view, setView] = useState<'table' | 'cards'>('table');
  const [revenue, setRevenue] = useState(721_000);
  const [provider, setProvider] = useState('claude');

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[13px] text-muted-foreground">Hybride · Atelier + Usine</p>
        <h1 className="text-[30px] font-bold tracking-[-0.02em]">Composants</h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Board title="Couleurs" tech="variables CSS du thème">
          <div className="grid grid-cols-4 gap-2.5 font-mono text-[11px] text-[#525252]">
            {COLORS.map(([name, cls]) => (
              <div key={name} className="flex flex-col gap-1.5">
                <div className={`h-11 rounded-[10px] ${cls}`} />
                {name}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Illustrations seulement</p>
          <div className="flex gap-2.5">
            {['bg-illu-coral', 'bg-illu-blue', 'bg-illu-green', 'bg-illu-amber'].map((c) => (
              <div key={c} className={`size-11 rounded-[10px] ${c}`} />
            ))}
          </div>
        </Board>

        <Board title="Typo" tech="next/font">
          <p className="text-[30px] font-bold tracking-[-0.02em]">Titre de page 30</p>
          <p className="text-[17px] font-semibold">Titre de section 17</p>
          <p className="text-sm text-[#404040]">Texte courant 14. Inter, chiffres tabulaires.</p>
          <p className="text-xs text-muted-foreground">Légende 12</p>
          <p className="font-mono text-[26px]">
            7 210 € <span className="text-sm text-success">+18 %</span>
          </p>
        </Board>

        <Board title="Boutons" tech="shadcn Button · Base UI">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="lg">+ Lancer une boutique</Button>
            <Button variant="outline">Secondaire</Button>
            <Button variant="ghost">Discret</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="danger">
              <Pause />
              Tout mettre en pause
            </Button>
            <Button disabled>
              <Spinner />
              Envoi…
            </Button>
            <Button variant="outline" size="icon" aria-label="Paramètres">
              <Settings />
            </Button>
          </div>
          <div className="mt-auto flex flex-wrap gap-2">
            <Pill tone="success">En ligne</Pill>
            <Pill tone="warning">PR à relire</Pill>
            <Pill tone="danger">Bloquée</Pill>
            <Pill tone="neutral">En pause</Pill>
            <Pill tone="outline">Brouillon</Pill>
          </div>
        </Board>

        <Board title="Champs" tech="Field · Input · Select · Switch">
          <Field>
            <FieldLabel htmlFor="cap">Plafond de dépense par jour</FieldLabel>
            <Input id="cap" defaultValue="60" className="font-mono" />
            <FieldDescription>Au-delà, l&apos;agent te demande la permission.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Fournisseur IA</FieldLabel>
            <Select
              items={[
                { value: 'claude', label: 'Claude' },
                { value: 'openai', label: 'ChatGPT' },
              ]}
              value={provider}
              onValueChange={(v) => setProvider(String(v))}
            >
              <SelectTrigger className="h-10 w-full rounded-[10px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="claude">Claude</SelectItem>
                <SelectItem value="openai">ChatGPT</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <label className="flex items-center justify-between text-sm">
            Validation humaine des PR
            <Switch defaultChecked />
          </label>
          <Segmented
            label="Affichage"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'table', label: 'Tableau' },
              { value: 'cards', label: 'Cartes' },
            ]}
          />
        </Board>

        <Board title="Icônes" tech="lucide-react · trait 1,75 · 18 px" className="lg:col-span-2">
          <div className="flex flex-wrap gap-3">
            {ICONS.map((icon, i) => (
              <IconTile key={i} icon={icon} size="lg" />
            ))}
            <IconTile icon={Pause} size="lg" tone="danger" />
          </div>
          <p className="text-xs text-muted-foreground">
            Icônes toujours en noir sur tuile gris clair, sauf l&apos;arrêt d&apos;urgence.
          </p>
        </Board>

        <Board title="Carte chiffre" tech="NumberFlow">
          <div className="rounded-[14px] border border-border">
            <Stat
              label="CA · 30 jours"
              value={<MoneyFlow money={{ cents: revenue, currency: 'EUR' }} />}
              hint="+18 % vs mois précédent"
              hintTone="success"
            />
          </div>
          <div className="rounded-[14px] border border-border">
            <Stat label="Budget du jour" value="38 / 60 €">
              <Meter value={38} max={60} label="Budget du jour" />
            </Stat>
          </div>
          <Button variant="outline" onClick={() => setRevenue((r) => r + 4900)}>
            Simuler une vente
          </Button>
        </Board>

        <Board title="Graphique" tech="shadcn Charts · Recharts" className="lg:col-span-2">
          <ChartContainer config={chartConfig} className="h-[180px] w-full">
            <BarChart data={sales} margin={{ left: 0, right: 0 }}>
              <XAxis dataKey="day" hide />
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
              <Bar
                dataKey="sales"
                radius={3}
                fill="var(--color-sales)"
                activeBar={{ fill: 'var(--chart-1)' }}
              />
            </BarChart>
          </ChartContainer>
        </Board>

        <Board title="Retours" tech="Sonner · Skeleton · Empty">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast('Nouvelle commande', { description: 'minimoi3d.com · 49 €' })}
            >
              Notification
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.success('Boutique mise en pause')}
            >
              Succès
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-[10px]" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-2.5 w-3/5" />
              <Skeleton className="h-2.5 w-1/3" />
            </div>
          </div>
          <Empty className="border border-dashed border-[#d4d4d4] p-4">
            <EmptyHeader>
              <EmptyMedia>
                <IconTile icon={ShoppingBag} />
              </EmptyMedia>
              <EmptyTitle className="text-[15px]">Aucune commande à traiter</EmptyTitle>
              <EmptyDescription>Les nouvelles commandes arriveront ici.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Board>
      </div>
    </div>
  );
}
