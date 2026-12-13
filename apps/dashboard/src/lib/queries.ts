'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from './api';

export const queryKeys = {
  me: ['me'] as const,
  summary: ['workspace', 'summary'] as const,
  portfolio: ['portfolio'] as const,
  business: (id: string) => ['businesses', id] as const,
  orders: (id: string) => ['businesses', id, 'orders'] as const,
  expenses: (id: string) => ['businesses', id, 'expenses'] as const,
  siteChanges: (id: string) => ['businesses', id, 'site-changes'] as const,
};

export const useMe = () =>
  useQuery({ queryKey: queryKeys.me, queryFn: api.me, staleTime: 5 * 60_000 });

export const useWorkspaceSummary = () =>
  useQuery({ queryKey: queryKeys.summary, queryFn: api.summary, refetchInterval: 30_000 });

export const usePortfolio = () =>
  useQuery({ queryKey: queryKeys.portfolio, queryFn: api.portfolio, refetchInterval: 30_000 });

export const useBusiness = (id: string) =>
  useQuery({ queryKey: queryKeys.business(id), queryFn: () => api.business(id) });
