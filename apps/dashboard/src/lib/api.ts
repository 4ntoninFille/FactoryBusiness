import type {
  ApiError as ApiErrorBody,
  AuthProviders,
  BusinessDetail,
  Expense,
  Me,
  Order,
  Page,
  PortfolioResponse,
  SiteChange,
  UpdateBusinessStatusBody,
  WorkspaceSummary,
} from '@factory/contracts';

/**
 * Client typé de l'API REST. Le dashboard appelle /api en même origine : Next relaie vers
 * le serveur (voir next.config.ts), donc les cookies de session restent first-party.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? `Erreur ${status}`);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(response.status, body);
  }
  return (await response.json()) as T;
}

const get = <T>(path: string) => request<T>(path);
const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PATCH', body: JSON.stringify(body) });

const list = (cursor?: string) => (cursor ? `?cursor=${encodeURIComponent(cursor)}` : '');

export const api = {
  authProviders: () => get<AuthProviders>('/meta/auth-providers'),
  me: () => get<Me>('/me'),
  summary: () => get<WorkspaceSummary>('/workspace/summary'),
  portfolio: () => get<PortfolioResponse>('/portfolio'),
  business: (id: string) => get<BusinessDetail>(`/businesses/${id}`),
  updateBusinessStatus: (id: string, body: UpdateBusinessStatusBody) =>
    patch<BusinessDetail>(`/businesses/${id}/status`, body),
  orders: (id: string, cursor?: string) =>
    get<Page<Order>>(`/businesses/${id}/orders${list(cursor)}`),
  expenses: (id: string, cursor?: string) =>
    get<Page<Expense>>(`/businesses/${id}/expenses${list(cursor)}`),
  siteChanges: (id: string, cursor?: string) =>
    get<Page<SiteChange>>(`/businesses/${id}/site-changes${list(cursor)}`),
};
