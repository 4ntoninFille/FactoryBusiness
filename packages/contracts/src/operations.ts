import { z } from 'zod';
import { isoDate, money, uuid } from './common.js';

export const orderStatus = z.enum([
  'NEEDS_ATTENTION',
  'PAID',
  'IN_PRODUCTION',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
]);
export type OrderStatus = z.infer<typeof orderStatus>;

export const order = z.object({
  id: uuid,
  businessId: uuid,
  reference: z.string(),
  status: orderStatus,
  customerName: z.string(),
  total: money,
  attentionNote: z.string().nullable(),
  placedAt: isoDate,
});
export type Order = z.infer<typeof order>;

export const expenseCategory = z.enum([
  'ADS',
  'AI',
  'MANUFACTURING',
  'DOMAIN',
  'HOSTING',
  'PAYMENT_FEES',
  'OTHER',
]);
export type ExpenseCategory = z.infer<typeof expenseCategory>;

export const expenseStatus = z.enum(['PENDING_APPROVAL', 'APPROVED', 'REJECTED']);
export type ExpenseStatus = z.infer<typeof expenseStatus>;

export const expense = z.object({
  id: uuid,
  businessId: uuid,
  category: expenseCategory,
  provider: z.string(),
  label: z.string(),
  amount: money,
  status: expenseStatus,
  incurredAt: isoDate,
});
export type Expense = z.infer<typeof expense>;

export const siteChangeStatus = z.enum(['OPEN', 'MERGED', 'CLOSED']);
export type SiteChangeStatus = z.infer<typeof siteChangeStatus>;

export const siteChange = z.object({
  id: uuid,
  businessId: uuid,
  number: z.number().int(),
  title: z.string(),
  url: z.string().nullable(),
  status: siteChangeStatus,
  openedAt: isoDate,
  closedAt: isoDate.nullable(),
});
export type SiteChange = z.infer<typeof siteChange>;

export const notificationKind = z.enum([
  'ORDER',
  'EXPENSE_APPROVAL',
  'SITE_CHANGE',
  'INCIDENT',
  'INFO',
]);
export type NotificationKind = z.infer<typeof notificationKind>;

export const notification = z.object({
  id: uuid,
  businessId: uuid.nullable(),
  kind: notificationKind,
  title: z.string(),
  body: z.string().nullable(),
  href: z.string().nullable(),
  readAt: isoDate.nullable(),
  createdAt: isoDate,
});
export type Notification = z.infer<typeof notification>;

/** Pagination simple par curseur (id de la dernière ligne reçue). */
export const listQuery = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  cursor: uuid.optional(),
});
export type ListQuery = z.infer<typeof listQuery>;

export const page = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: uuid.nullable() });
export type Page<T> = { items: T[]; nextCursor: string | null };
