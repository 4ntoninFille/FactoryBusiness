import { z } from 'zod';
import { isoDate, money, uuid } from './common.js';

export const businessStatus = z.enum(['DRAFT', 'BUILDING', 'LIVE', 'PAUSED', 'ARCHIVED']);
export type BusinessStatus = z.infer<typeof businessStatus>;

/**
 * Ce qui demande l'attention de l'opérateur sur une boutique. `null` quand tout tourne :
 * seules ces lignes prennent de la couleur dans le dashboard.
 */
export const attention = z.object({
  kind: z.enum(['site_change', 'expense_approval', 'order']),
  count: z.number().int().positive(),
});
export type Attention = z.infer<typeof attention>;

export const businessSummary = z.object({
  id: uuid,
  name: z.string(),
  slug: z.string(),
  tagline: z.string().nullable(),
  status: businessStatus,
  domain: z.string().nullable(),
  illustrationSvg: z.string().nullable(),
  revenue30d: money,
  net30d: money,
  orders30d: z.number().int(),
  /** CA par jour sur 30 jours, en centimes, du plus ancien au plus récent. */
  trend30d: z.array(z.number().int()),
  attention: attention.nullable(),
});
export type BusinessSummary = z.infer<typeof businessSummary>;

export const portfolioOverview = z.object({
  revenue30d: money,
  revenuePrev30d: money,
  net30d: money,
  /** Marge nette en pourcentage, `null` sans chiffre d'affaires. */
  marginPct: z.number().nullable(),
  budgetToday: z.object({ spent: money, cap: money }),
  pending: z.object({
    siteChanges: z.number().int(),
    orders: z.number().int(),
    expenses: z.number().int(),
    total: z.number().int(),
  }),
});
export type PortfolioOverview = z.infer<typeof portfolioOverview>;

export const portfolioResponse = z.object({
  overview: portfolioOverview,
  businesses: z.array(businessSummary),
});
export type PortfolioResponse = z.infer<typeof portfolioResponse>;

export const businessWeek = z.object({
  /** Lundi de la semaine (ISO). */
  weekStart: isoDate,
  sales: money,
  expenses: money,
});
export type BusinessWeek = z.infer<typeof businessWeek>;

export const agentEvent = z.object({
  id: uuid,
  summary: z.string(),
  occurredAt: isoDate,
});
export type AgentEvent = z.infer<typeof agentEvent>;

export const businessDetail = z.object({
  id: uuid,
  name: z.string(),
  slug: z.string(),
  tagline: z.string().nullable(),
  description: z.string().nullable(),
  status: businessStatus,
  domain: z.string().nullable(),
  repoFullName: z.string().nullable(),
  fulfillmentLabel: z.string().nullable(),
  illustrationSvg: z.string().nullable(),
  launchedAt: isoDate.nullable(),
  dailyBudgetCap: money,
  approvalThreshold: money,
  attention: attention.nullable(),
  kpis: z.object({
    revenue30d: money,
    /** Variation du CA vs les 30 jours précédents, en %, `null` sans base de comparaison. */
    revenueChangePct: z.number().nullable(),
    net30d: money,
    marginPct: z.number().nullable(),
    orders30d: z.number().int(),
    averageOrder: money.nullable(),
    adCostPerOrder: money.nullable(),
    adCostPerOrderPrev: money.nullable(),
  }),
  /** 8 dernières semaines, de la plus ancienne à la plus récente. */
  weeks: z.array(businessWeek),
  recentEvents: z.array(agentEvent),
  counts: z.object({
    orders: z.number().int(),
    expenses: z.number().int(),
    siteChanges: z.number().int(),
  }),
});
export type BusinessDetail = z.infer<typeof businessDetail>;

/** Changement de statut demandé par l'opérateur. */
export const updateBusinessStatusBody = z.object({
  status: z.enum(['LIVE', 'PAUSED']),
});
export type UpdateBusinessStatusBody = z.infer<typeof updateBusinessStatusBody>;
