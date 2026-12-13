/**
 * Données d'exemple pour le développement local : un compte, son workspace et 4 boutiques
 * avec 90 jours de commandes, de dépenses, de PR et d'actions de l'agent.
 *
 *   pnpm db:seed            (crée le compte s'il n'existe pas, puis remplace les données métier
 *                            de SON workspace uniquement)
 *
 * Identifiants : SEED_EMAIL / SEED_PASSWORD, sinon les valeurs de dev ci-dessous.
 */
import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { config as loadDotenv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { createAuth, createPersonalWorkspace } from '../auth/auth.factory.js';
import { addDays, startOfDay } from '../common/time.js';
import { validateEnv } from '../config/env.js';
import { PrismaClient, type Prisma } from '../generated/prisma/client.js';

const DEV_EMAIL = 'anto@factory.local';
const DEV_PASSWORD = 'factory-demo-2026';

loadDotenv({ path: new URL('../../../../.env', import.meta.url).pathname, quiet: true });
const env = validateEnv(process.env);
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });

/** Générateur pseudo-aléatoire déterministe : le seed produit toujours les mêmes chiffres. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 80">${body}</svg>`;

interface ShopSpec {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: 'LIVE' | 'BUILDING';
  illustration: string;
  fulfillment: string;
  capCents: number;
  thresholdCents: number;
  launchedDaysAgo: number | null;
  /** Commandes sur les 30 derniers jours et panier moyen (centimes). */
  orders30: number;
  basketCents: number;
  /** Croissance : part des commandes de la période précédente vs la récente. */
  previousRatio: number;
  /** Part du CA qui part en fabrication. */
  manufacturingRatio: number;
  adsPerDayCents: number;
  prefix: string;
  supplier: string;
}

const SHOPS: ShopSpec[] = [
  {
    slug: 'postalemoi',
    name: 'postalemoi.fr',
    tagline: 'Cartes postales perso',
    description: 'Cartes postales imprimées à partir de tes photos, envoyées pour toi.',
    status: 'LIVE',
    illustration: svg(
      '<rect x="14" y="14" width="70" height="48" rx="6" fill="#FFFFFF" stroke="#D4D4D4" stroke-width="3"/><rect x="62" y="20" width="14" height="16" rx="2" fill="#FF8A65"/><circle cx="84" cy="58" r="15" fill="#FF8A65"/>',
    ),
    fulfillment: 'Impression et envoi postal',
    capCents: 3500,
    thresholdCents: 1500,
    launchedDaysAgo: 120,
    orders30: 87,
    basketCents: 2690,
    previousRatio: 0.82,
    manufacturingRatio: 0.42,
    adsPerDayCents: 2050,
    prefix: 'PM',
    supplier: 'gelato',
  },
  {
    slug: 'minimoi3d',
    name: 'minimoi3d.com',
    tagline: 'Figurines 3D',
    description: 'Figurines 3D à ton image · impression à la demande',
    status: 'LIVE',
    illustration: svg(
      '<path d="M55 10l26 15v30L55 70 29 55V25Z" fill="#DCE4FF"/><path d="M55 10l26 15-26 15-26-15Z" fill="#7C9CFF"/>',
    ),
    fulfillment: 'Impression 3D',
    capCents: 6000,
    thresholdCents: 2000,
    launchedDaysAgo: 72,
    orders30: 41,
    basketCents: 10200,
    previousRatio: 0.8,
    manufacturingRatio: 0.58,
    adsPerDayCents: 2000,
    prefix: 'MM',
    supplier: 'print3d',
  },
  {
    slug: 'lumiphane',
    name: 'lumiphane.fr',
    tagline: 'Lampes design',
    description: 'Lampes imprimées en 3D, dessinées par l’agent.',
    status: 'BUILDING',
    illustration: svg(
      '<circle cx="55" cy="34" r="26" fill="#FFE7AE"/><path d="M40 28h30l-6 24H46Z" fill="#FFC24B"/>',
    ),
    fulfillment: 'Impression 3D',
    capCents: 1000,
    thresholdCents: 1000,
    launchedDaysAgo: null,
    orders30: 0,
    basketCents: 0,
    previousRatio: 0,
    manufacturingRatio: 0,
    adsPerDayCents: 0,
    prefix: 'LP',
    supplier: 'print3d',
  },
  {
    slug: 'quartierposter',
    name: 'quartierposter.fr',
    tagline: 'Posters de quartier',
    description: 'Posters minimalistes de ton quartier.',
    status: 'LIVE',
    illustration: svg(
      '<rect x="30" y="8" width="50" height="64" rx="4" fill="#FFFFFF" stroke="#D4D4D4" stroke-width="3"/><path d="M36 54l12-16 9 10 6-6 11 12Z" fill="#4CC79A"/>',
    ),
    fulfillment: 'Impression poster',
    capCents: 1500,
    thresholdCents: 1000,
    launchedDaysAgo: 95,
    orders30: 23,
    basketCents: 3000,
    previousRatio: 1.25,
    manufacturingRatio: 0.45,
    adsPerDayCents: 1300,
    prefix: 'QP',
    supplier: 'gelato',
  },
];

const FIRST_NAMES = [
  'Camille',
  'Léa',
  'Hugo',
  'Manon',
  'Lucas',
  'Inès',
  'Jules',
  'Chloé',
  'Nathan',
  'Sarah',
  'Tom',
  'Zoé',
];
const LAST_NAMES = [
  'Martin',
  'Bernard',
  'Dubois',
  'Thomas',
  'Robert',
  'Petit',
  'Durand',
  'Leroy',
  'Moreau',
  'Simon',
];

async function ensureUser(): Promise<{ workspaceId: string; timezone: string; email: string }> {
  const email = process.env.SEED_EMAIL ?? DEV_EMAIL;
  const password = process.env.SEED_PASSWORD ?? DEV_PASSWORD;
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const auth = createAuth(prisma, {
      baseURL: env.BETTER_AUTH_URL,
      secret: env.BETTER_AUTH_SECRET,
      dashboardUrl: env.DASHBOARD_URL,
    });
    await auth.api.signUpEmail({ body: { email, password, name: 'anto' } });
    user = await prisma.user.findUniqueOrThrow({ where: { email } });
    console.log(`• compte créé : ${email}`);
  }
  let membership = await prisma.membership.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
    include: { workspace: true },
  });
  if (!membership) {
    await createPersonalWorkspace(prisma, user);
    membership = await prisma.membership.findFirstOrThrow({
      where: { userId: user.id },
      include: { workspace: true },
    });
  }
  return { workspaceId: membership.workspaceId, timezone: membership.workspace.timezone, email };
}

async function main() {
  const { workspaceId, timezone, email } = await ensureUser();
  const now = new Date();
  const today = startOfDay(now, timezone);
  const at = (daysAgo: number, hour: number, minute = 0) =>
    new Date(addDays(today, -daysAgo).getTime() + (hour * 60 + minute) * 60_000);

  // Remplace uniquement les données métier de ce workspace.
  await prisma.business.deleteMany({ where: { workspaceId } });
  await prisma.notification.deleteMany({ where: { workspaceId } });
  await prisma.agentEvent.deleteMany({ where: { workspaceId } });

  const ids: Record<string, string> = {};
  for (const [index, shop] of SHOPS.entries()) {
    const random = rng(index + 7);
    const business = await prisma.business.create({
      data: {
        workspaceId,
        slug: shop.slug,
        name: shop.name,
        tagline: shop.tagline,
        description: shop.description,
        status: shop.status,
        illustrationSvg: shop.illustration,
        domain: shop.name,
        repoFullName: `factory-shops/${shop.slug}`,
        fulfillmentLabel: shop.fulfillment,
        dailyBudgetCapCents: shop.capCents,
        approvalThresholdCents: shop.thresholdCents,
        launchedAt: shop.launchedDaysAgo === null ? null : at(shop.launchedDaysAgo, 10),
      },
    });
    ids[shop.slug] = business.id;

    // Commandes : 30 derniers jours + 2 périodes précédentes, avec une légère pente.
    const orders: Prisma.OrderCreateManyInput[] = [];
    const periods = [
      { from: 0, count: shop.orders30 },
      { from: 30, count: Math.round(shop.orders30 * shop.previousRatio) },
      { from: 60, count: Math.round(shop.orders30 * shop.previousRatio * 0.8) },
    ];
    let sequence = 1000;
    for (const period of periods) {
      for (let i = 0; i < period.count; i++) {
        // Plus de commandes vers la fin de la période quand la boutique grandit.
        const skew = shop.previousRatio < 1 ? Math.sqrt(random()) : random();
        const daysAgo = period.from + Math.floor((1 - skew) * 30);
        if (shop.launchedDaysAgo !== null && daysAgo > shop.launchedDaysAgo) continue;
        const total = Math.round(shop.basketCents * (0.6 + random() * 0.8));
        orders.push({
          workspaceId,
          businessId: business.id,
          reference: `${shop.prefix}-${sequence++}`,
          status:
            daysAgo < 2
              ? 'PAID'
              : daysAgo < 6
                ? 'IN_PRODUCTION'
                : daysAgo < 10
                  ? 'SHIPPED'
                  : 'DELIVERED',
          customerName: `${FIRST_NAMES[Math.floor(random() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(random() * LAST_NAMES.length)]}`,
          totalCents: total,
          placedAt: at(daysAgo, 8 + Math.floor(random() * 14), Math.floor(random() * 60)),
        });
      }
    }
    orders.sort((a, b) => +new Date(a.placedAt) - +new Date(b.placedAt));
    orders.forEach((o, i) => (o.reference = `${shop.prefix}-${1000 + i}`));
    await prisma.order.createMany({ data: orders });

    // Dépenses : fabrication par commande, pub et IA par jour, domaine et hébergement.
    const expenses: Prisma.ExpenseCreateManyInput[] = [];
    for (const o of orders) {
      expenses.push({
        workspaceId,
        businessId: business.id,
        category: 'MANUFACTURING',
        provider: shop.supplier,
        label: `Fabrication ${o.reference}`,
        amountCents: Math.round(o.totalCents * shop.manufacturingRatio),
        incurredAt: o.placedAt,
      });
    }
    const activeDays = Math.min(90, shop.launchedDaysAgo ?? 12);
    for (let d = 0; d < activeDays; d++) {
      if (shop.adsPerDayCents > 0) {
        expenses.push({
          workspaceId,
          businessId: business.id,
          category: 'ADS',
          provider: 'meta-ads',
          label: 'Campagne Meta',
          amountCents: Math.round(shop.adsPerDayCents * (0.7 + random() * 0.6)),
          incurredAt: at(d, 6),
        });
      }
      expenses.push({
        workspaceId,
        businessId: business.id,
        category: 'AI',
        provider: 'anthropic',
        label: 'Agent : génération et suivi',
        amountCents: Math.round(
          shop.status === 'BUILDING' ? 600 + random() * 300 : 80 + random() * 120,
        ),
        incurredAt: at(d, 3),
      });
    }
    expenses.push({
      workspaceId,
      businessId: business.id,
      category: 'DOMAIN',
      provider: 'ovh',
      label: `Domaine ${shop.name}`,
      amountCents: 799,
      incurredAt: at(shop.launchedDaysAgo ?? 9, 9),
    });
    await prisma.expense.createMany({ data: expenses });
  }

  const postale = ids.postalemoi!;
  const minimoi = ids.minimoi3d!;
  const lumi = ids.lumiphane!;
  const quartier = ids.quartierposter!;

  // Ce qui attend l'opérateur.
  // Les commandes les plus récentes sont celles qui bloquent.
  const lastPostale = await prisma.order.findFirst({
    where: { businessId: postale },
    orderBy: { placedAt: 'desc' },
  });
  if (lastPostale) {
    await prisma.order.update({
      where: { id: lastPostale.id },
      data: { status: 'NEEDS_ATTENTION', attentionNote: 'Photo trop petite pour l’impression' },
    });
  }
  const lastMini = await prisma.order.findFirst({
    where: { businessId: minimoi },
    orderBy: { placedAt: 'desc' },
  });
  if (lastMini) {
    await prisma.order.update({
      where: { id: lastMini.id },
      data: {
        status: 'NEEDS_ATTENTION',
        attentionNote: 'Le client demande une retouche du modèle',
      },
    });
  }
  await prisma.expense.create({
    data: {
      workspaceId,
      businessId: quartier,
      category: 'ADS',
      provider: 'meta-ads',
      label: 'Hausse de la campagne à 15 €/jour',
      amountCents: 1500,
      status: 'PENDING_APPROVAL',
      incurredAt: now,
    },
  });

  // Évolutions de site (PR).
  const changes: Omit<Prisma.SiteChangeCreateManyInput, 'workspaceId'>[] = [
    {
      businessId: lumi,
      number: 1,
      title: 'Première version du site',
      status: 'OPEN',
      openedAt: at(1, 16),
    },
    {
      businessId: lumi,
      number: 2,
      title: 'Fiches produits des 6 lampes',
      status: 'OPEN',
      openedAt: at(0, 9),
    },
    {
      businessId: lumi,
      number: 3,
      title: 'Mentions légales et CGV',
      status: 'OPEN',
      openedAt: at(0, 11),
    },
    {
      businessId: minimoi,
      number: 11,
      title: 'Galerie des figurines livrées',
      status: 'MERGED',
      openedAt: at(9, 10),
      closedAt: at(8, 18),
    },
    {
      businessId: minimoi,
      number: 12,
      title: 'Avis clients',
      status: 'MERGED',
      openedAt: at(2, 14),
      closedAt: at(1, 17),
    },
    {
      businessId: postale,
      number: 7,
      title: 'Choix du papier mat ou brillant',
      status: 'MERGED',
      openedAt: at(15, 10),
      closedAt: at(14, 9),
    },
    {
      businessId: quartier,
      number: 4,
      title: 'Nouveau format A2',
      status: 'CLOSED',
      openedAt: at(20, 10),
      closedAt: at(19, 12),
    },
  ];
  await prisma.siteChange.createMany({
    data: changes.map((c) => {
      const slug = Object.entries(ids).find(([, id]) => id === c.businessId)?.[0];
      return {
        ...c,
        workspaceId,
        url: `https://github.com/factory-shops/${slug}/pull/${c.number}`,
      };
    }),
  });

  // Journal de l'agent.
  await prisma.agentEvent.createMany({
    data: [
      {
        businessId: minimoi,
        summary: '3 commandes envoyées en fabrication',
        occurredAt: at(0, 16, 5),
      },
      {
        businessId: minimoi,
        summary: 'Visuel pub n°7 testé, garde le n°4',
        occurredAt: at(0, 11, 20),
      },
      { businessId: minimoi, summary: 'PR #12 mergée : avis clients', occurredAt: at(1, 17) },
      {
        businessId: postale,
        summary: 'Relance envoyée pour 2 photos trop petites',
        occurredAt: at(0, 10, 40),
      },
      { businessId: postale, summary: 'Budget pub ajusté à 20 €/jour', occurredAt: at(2, 9, 15) },
      {
        businessId: lumi,
        summary: 'PR #3 ouverte : mentions légales et CGV',
        occurredAt: at(0, 11),
      },
      {
        businessId: lumi,
        summary: 'Site construit, en attente de ta relecture',
        occurredAt: at(1, 16),
      },
      {
        businessId: quartier,
        summary: 'Demande à passer la pub à 15 €/jour',
        occurredAt: at(0, 8, 30),
      },
      {
        businessId: quartier,
        summary: 'Pub mise en pause : coût par vente trop élevé',
        occurredAt: at(3, 18),
      },
    ].map((e) => ({ ...e, workspaceId })),
  });

  await prisma.notification.createMany({
    data: [
      {
        kind: 'ORDER' as const,
        businessId: minimoi,
        title: 'Nouvelle commande',
        body: 'minimoi3d.com · 49 €',
        createdAt: at(0, 16),
      },
      {
        kind: 'EXPENSE_APPROVAL' as const,
        businessId: quartier,
        title: 'Dépense au-dessus du seuil',
        body: 'quartierposter.fr · pub 15 €/jour',
        createdAt: at(0, 8, 30),
      },
      {
        kind: 'SITE_CHANGE' as const,
        businessId: lumi,
        title: 'PR à relire',
        body: 'lumiphane.fr · Mentions légales et CGV',
        createdAt: at(0, 11),
      },
      {
        kind: 'ORDER' as const,
        businessId: postale,
        title: 'Commande bloquée',
        body: 'postalemoi.fr · photo trop petite',
        createdAt: at(0, 10, 40),
      },
    ].map((n) => ({ ...n, id: randomUUID(), workspaceId })),
  });

  const count = await prisma.order.count({ where: { workspaceId } });
  console.log(`✓ ${SHOPS.length} boutiques, ${count} commandes dans le workspace de ${email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
