import type {
  BusinessDetail,
  BusinessSummary,
  Expense,
  ListQuery,
  Order,
  Page,
  PortfolioResponse,
  SiteChange,
  UpdateBusinessStatusBody,
} from '@factory/contracts';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { addDays, dayIndex, startOfDay, startOfWeek } from '../common/time.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { WorkspaceContext } from '../workspace/workspace.context.js';
import {
  attentionFor,
  bucketize,
  changePct,
  countsAsRevenue,
  marginPct,
  sumCents,
} from './metrics.js';

/** Devise par défaut d'un workspace sans boutique (les montants restent stockés avec leur devise). */
const FALLBACK_CURRENCY = 'EUR';
const BUDGETED_STATUSES = ['LIVE', 'BUILDING'] as const;

type Counts = { openSiteChanges: number; pendingExpenses: number; ordersNeedingAttention: number };

/**
 * Lectures du portefeuille et des boutiques. Chaque requête est bornée au workspace courant.
 * Les agrégats sont calculés en mémoire : volumes d'une seule personne pour l'instant ;
 * à passer en SQL (ou en vues matérialisées) quand le SaaS aura de gros workspaces.
 */
@Injectable()
export class BusinessesService {
  constructor(private readonly prisma: PrismaService) {}

  async portfolio(ws: WorkspaceContext, now = new Date()): Promise<PortfolioResponse> {
    const { workspaceId, timezone } = ws;
    const today = startOfDay(now, timezone);
    const from30 = addDays(today, -29);
    const from60 = addDays(from30, -30);

    const [businesses, orders, expenses30, expensesToday, counts] = await Promise.all([
      this.prisma.business.findMany({
        where: { workspaceId, status: { not: 'ARCHIVED' } },
        orderBy: [{ launchedAt: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.order.findMany({
        where: { workspaceId, placedAt: { gte: from60 } },
        select: { businessId: true, totalCents: true, status: true, placedAt: true },
      }),
      this.prisma.expense.findMany({
        where: { workspaceId, status: 'APPROVED', incurredAt: { gte: from30 } },
        select: { businessId: true, amountCents: true },
      }),
      this.prisma.expense.aggregate({
        where: { workspaceId, status: 'APPROVED', incurredAt: { gte: today } },
        _sum: { amountCents: true },
      }),
      this.attentionCounts(workspaceId),
    ]);

    const currency = businesses[0]?.currency ?? FALLBACK_CURRENCY;
    const money = (cents: number) => ({ cents, currency });
    const revenueOrders = orders.filter(countsAsRevenue);
    const recent = revenueOrders.filter((o) => o.placedAt >= from30);
    const previous = revenueOrders.filter((o) => o.placedAt < from30);

    const summaries: BusinessSummary[] = businesses.map((b) => {
      const mine = recent.filter((o) => o.businessId === b.id);
      const revenue = sumCents(mine, (o) => o.totalCents);
      const spent = sumCents(
        expenses30.filter((e) => e.businessId === b.id),
        (e) => e.amountCents,
      );
      return {
        id: b.id,
        name: b.name,
        slug: b.slug,
        tagline: b.tagline,
        status: b.status,
        domain: b.domain,
        illustrationSvg: b.illustrationSvg,
        revenue30d: { cents: revenue, currency: b.currency },
        net30d: { cents: revenue - spent, currency: b.currency },
        orders30d: mine.length,
        trend30d: bucketize(
          mine,
          30,
          (o) => dayIndex(from30, o.placedAt, timezone),
          (o) => o.totalCents,
        ),
        attention: attentionFor(counts.get(b.id) ?? emptyCounts()),
      };
    });

    const revenue30 = sumCents(recent, (o) => o.totalCents);
    const net30 = revenue30 - sumCents(expenses30, (e) => e.amountCents);
    const totals = [...counts.values()].reduce(
      (acc, c) => ({
        siteChanges: acc.siteChanges + c.openSiteChanges,
        orders: acc.orders + c.ordersNeedingAttention,
        expenses: acc.expenses + c.pendingExpenses,
      }),
      { siteChanges: 0, orders: 0, expenses: 0 },
    );

    return {
      overview: {
        revenue30d: money(revenue30),
        revenuePrev30d: money(sumCents(previous, (o) => o.totalCents)),
        net30d: money(net30),
        marginPct: marginPct(net30, revenue30),
        budgetToday: {
          spent: money(expensesToday._sum.amountCents ?? 0),
          cap: money(
            sumCents(
              businesses.filter((b) => (BUDGETED_STATUSES as readonly string[]).includes(b.status)),
              (b) => b.dailyBudgetCapCents,
            ),
          ),
        },
        pending: { ...totals, total: totals.siteChanges + totals.orders + totals.expenses },
      },
      businesses: summaries,
    };
  }

  async detail(ws: WorkspaceContext, id: string, now = new Date()): Promise<BusinessDetail> {
    const { workspaceId, timezone } = ws;
    const business = await this.find(workspaceId, id);
    const today = startOfDay(now, timezone);
    const from30 = addDays(today, -29);
    const from60 = addDays(from30, -30);
    const firstWeek = addDays(startOfWeek(now, timezone), -7 * 7);
    const since = from60 < firstWeek ? from60 : firstWeek;

    const [orders, expenses, events, counts, totals] = await Promise.all([
      this.prisma.order.findMany({
        where: { workspaceId, businessId: id, placedAt: { gte: since } },
        select: { businessId: true, totalCents: true, status: true, placedAt: true },
      }),
      this.prisma.expense.findMany({
        where: { workspaceId, businessId: id, status: 'APPROVED', incurredAt: { gte: since } },
        select: { amountCents: true, category: true, incurredAt: true },
      }),
      this.prisma.agentEvent.findMany({
        where: { workspaceId, businessId: id },
        orderBy: { occurredAt: 'desc' },
        take: 5,
      }),
      this.attentionCounts(workspaceId, id),
      Promise.all([
        this.prisma.order.count({ where: { workspaceId, businessId: id } }),
        this.prisma.expense.count({ where: { workspaceId, businessId: id } }),
        this.prisma.siteChange.count({ where: { workspaceId, businessId: id } }),
      ]),
    ]);

    const money = (cents: number) => ({ cents, currency: business.currency });
    const revenueOrders = orders.filter(countsAsRevenue);
    const inWindow = <T>(rows: T[], at: (row: T) => Date, from: Date, to: Date) =>
      rows.filter((row) => at(row) >= from && at(row) < to);
    const end = addDays(today, 1);

    const recentOrders = inWindow(revenueOrders, (o) => o.placedAt, from30, end);
    const prevOrders = inWindow(revenueOrders, (o) => o.placedAt, from60, from30);
    const recentExpenses = inWindow(expenses, (e) => e.incurredAt, from30, end);
    const prevExpenses = inWindow(expenses, (e) => e.incurredAt, from60, from30);

    const revenue = sumCents(recentOrders, (o) => o.totalCents);
    const net = revenue - sumCents(recentExpenses, (e) => e.amountCents);
    const adsCost = (rows: typeof expenses) =>
      sumCents(
        rows.filter((e) => e.category === 'ADS'),
        (e) => e.amountCents,
      );
    const perOrder = (cents: number, count: number) =>
      count > 0 ? money(Math.round(cents / count)) : null;

    const weekIndex = (at: Date) => Math.floor(dayIndex(firstWeek, at, timezone) / 7);
    const sales = bucketize(
      revenueOrders,
      8,
      (o) => weekIndex(o.placedAt),
      (o) => o.totalCents,
    );
    const spent = bucketize(
      expenses,
      8,
      (e) => weekIndex(e.incurredAt),
      (e) => e.amountCents,
    );

    return {
      id: business.id,
      name: business.name,
      slug: business.slug,
      tagline: business.tagline,
      description: business.description,
      status: business.status,
      domain: business.domain,
      repoFullName: business.repoFullName,
      fulfillmentLabel: business.fulfillmentLabel,
      illustrationSvg: business.illustrationSvg,
      launchedAt: business.launchedAt?.toISOString() ?? null,
      dailyBudgetCap: money(business.dailyBudgetCapCents),
      approvalThreshold: money(business.approvalThresholdCents),
      attention: attentionFor(counts.get(id) ?? emptyCounts()),
      kpis: {
        revenue30d: money(revenue),
        revenueChangePct: changePct(
          revenue,
          sumCents(prevOrders, (o) => o.totalCents),
        ),
        net30d: money(net),
        marginPct: marginPct(net, revenue),
        orders30d: recentOrders.length,
        averageOrder: perOrder(revenue, recentOrders.length),
        adCostPerOrder: perOrder(adsCost(recentExpenses), recentOrders.length),
        adCostPerOrderPrev: perOrder(adsCost(prevExpenses), prevOrders.length),
      },
      weeks: sales.map((cents, i) => ({
        weekStart: addDays(firstWeek, i * 7).toISOString(),
        sales: money(cents),
        expenses: money(spent[i] ?? 0),
      })),
      recentEvents: events.map((e) => ({
        id: e.id,
        summary: e.summary,
        occurredAt: e.occurredAt.toISOString(),
      })),
      counts: { orders: totals[0], expenses: totals[1], siteChanges: totals[2] },
    };
  }

  async orders(ws: WorkspaceContext, id: string, query: ListQuery): Promise<Page<Order>> {
    await this.find(ws.workspaceId, id);
    const rows = await this.prisma.order.findMany({
      where: { workspaceId: ws.workspaceId, businessId: id },
      orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
      ...paginate(query),
    });
    return toPage(rows, query, (o) => ({
      id: o.id,
      businessId: o.businessId,
      reference: o.reference,
      status: o.status,
      customerName: o.customerName,
      total: { cents: o.totalCents, currency: o.currency },
      attentionNote: o.attentionNote,
      placedAt: o.placedAt.toISOString(),
    }));
  }

  async expenses(ws: WorkspaceContext, id: string, query: ListQuery): Promise<Page<Expense>> {
    await this.find(ws.workspaceId, id);
    const rows = await this.prisma.expense.findMany({
      where: { workspaceId: ws.workspaceId, businessId: id },
      orderBy: [{ incurredAt: 'desc' }, { id: 'desc' }],
      ...paginate(query),
    });
    return toPage(rows, query, (e) => ({
      id: e.id,
      businessId: e.businessId,
      category: e.category,
      provider: e.provider,
      label: e.label,
      amount: { cents: e.amountCents, currency: e.currency },
      status: e.status,
      incurredAt: e.incurredAt.toISOString(),
    }));
  }

  async siteChanges(ws: WorkspaceContext, id: string, query: ListQuery): Promise<Page<SiteChange>> {
    await this.find(ws.workspaceId, id);
    const rows = await this.prisma.siteChange.findMany({
      where: { workspaceId: ws.workspaceId, businessId: id },
      orderBy: [{ openedAt: 'desc' }, { id: 'desc' }],
      ...paginate(query),
    });
    return toPage(rows, query, (c) => ({
      id: c.id,
      businessId: c.businessId,
      number: c.number,
      title: c.title,
      url: c.url,
      status: c.status,
      openedAt: c.openedAt.toISOString(),
      closedAt: c.closedAt?.toISOString() ?? null,
    }));
  }

  /**
   * Pause / reprise demandée par l'opérateur. Ne change que le statut pour l'instant :
   * l'arrêt effectif (pub, conteneur) arrive avec le kill switch.
   */
  async updateStatus(
    ws: WorkspaceContext,
    id: string,
    body: UpdateBusinessStatusBody,
  ): Promise<BusinessDetail> {
    const business = await this.find(ws.workspaceId, id);
    if (business.status !== 'LIVE' && business.status !== 'PAUSED') {
      throw new BadRequestException(
        'Seule une boutique en ligne ou en pause peut changer de statut',
      );
    }
    await this.prisma.business.update({
      where: { id: business.id },
      data: { status: body.status },
    });
    return this.detail(ws, id);
  }

  private async find(workspaceId: string, id: string) {
    const business = await this.prisma.business.findFirst({ where: { id, workspaceId } });
    if (!business) throw new NotFoundException('Boutique introuvable');
    return business;
  }

  private async attentionCounts(workspaceId: string, businessId?: string) {
    const scope = { workspaceId, ...(businessId ? { businessId } : {}) };
    const [changes, expenses, orders] = await Promise.all([
      this.prisma.siteChange.groupBy({
        by: ['businessId'],
        where: { ...scope, status: 'OPEN' },
        _count: { _all: true },
      }),
      this.prisma.expense.groupBy({
        by: ['businessId'],
        where: { ...scope, status: 'PENDING_APPROVAL' },
        _count: { _all: true },
      }),
      this.prisma.order.groupBy({
        by: ['businessId'],
        where: { ...scope, status: 'NEEDS_ATTENTION' },
        _count: { _all: true },
      }),
    ]);
    const counts = new Map<string, Counts>();
    const at = (id: string) => {
      const existing = counts.get(id);
      if (existing) return existing;
      const created = emptyCounts();
      counts.set(id, created);
      return created;
    };
    for (const c of changes) at(c.businessId).openSiteChanges = c._count._all;
    for (const e of expenses) at(e.businessId).pendingExpenses = e._count._all;
    for (const o of orders) at(o.businessId).ordersNeedingAttention = o._count._all;
    return counts;
  }
}

const emptyCounts = (): Counts => ({
  openSiteChanges: 0,
  pendingExpenses: 0,
  ordersNeedingAttention: 0,
});

const paginate = (query: ListQuery) => ({
  take: query.limit + 1,
  ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
});

function toPage<Row extends { id: string }, Item>(
  rows: Row[],
  query: ListQuery,
  map: (row: Row) => Item,
): Page<Item> {
  const hasMore = rows.length > query.limit;
  const items = hasMore ? rows.slice(0, query.limit) : rows;
  return { items: items.map(map), nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
}
