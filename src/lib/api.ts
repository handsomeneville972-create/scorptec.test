import type { Listing, Message, Order, PricePoint, PriceReport, Profile, Store } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error('Could not reach CHICHO. Check your connection and try again.');
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error((json && json.error) || `Request failed (${res.status}). Try again.`);
  return json as T;
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const api = {
  listings: () => request<Listing[]>('/api/listings'),
  createListing: (payload: Record<string, unknown>) =>
    request<Listing>('/api/listings', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  deleteListing: (id: number) => request<{ ok: boolean }>(`/api/listings?id=${id}`, { method: 'DELETE' }),

  stores: () => request<Store[]>('/api/stores'),
  store: (slug: string) => request<{ store: Store; listings: Listing[] }>(`/api/stores?slug=${encodeURIComponent(slug)}`),

  orders: () => request<Order[]>('/api/orders'),
  order: (id: number) => request<Order>(`/api/orders?id=${id}`),
  createOrder: (payload: Record<string, unknown>) =>
    request<Order>('/api/orders', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  updateOrder: (payload: Record<string, unknown>) =>
    request<Order>('/api/orders', { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(payload) }),

  messages: () => request<Message[]>('/api/messages'),
  postMessage: (payload: Record<string, unknown>) =>
    request<Message>('/api/messages', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),

  pricePoints: () => request<PricePoint[]>('/api/price-points'),
  priceReports: () => request<PriceReport[]>('/api/price-reports'),
  postPriceReport: (payload: Record<string, unknown>) =>
    request<PriceReport>('/api/price-reports', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),

  profile: () => request<Profile>('/api/profile'),
  updateProfile: (payload: Record<string, unknown>) =>
    request<Profile>('/api/profile', { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(payload) }),

  upload: (payload: { fileName: string; fileBase64: string; contentType: string }) =>
    request<{ url: string }>('/api/upload', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
};
