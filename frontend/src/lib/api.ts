import type { Offer, OffersPageResponse, User } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    const msg = (error as { detail?: string; error?: string })?.detail
      ?? (error as { detail?: string; error?: string })?.error
      ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }

  if (res.status === 204) return null as T;
  return res.json();
}

export const authApi = {
  register: (data: {
    email: string;
    password: string;
    firstname: string;
    lastname: string;
    city: string;
  }) => apiFetch("/auth/register", { method: "POST", body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    apiFetch("/auth/login", { method: "POST", body: JSON.stringify(data) }),

  logout: () => apiFetch("/auth/logout", { method: "POST" }),

  me: () => apiFetch<User>("/auth/me"),
};

export interface OffersParams {
  page?: number;
  size?: number;
  q?: string;
  countries?: string;
  contract?: string;
  remote?: string;
  min_salary?: number;
  max_salary?: number;
  stack?: string;
}

export const offersApi = {
  list: (params: OffersParams = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return apiFetch<OffersPageResponse>(`/offers${qs ? `?${qs}` : ""}`);
  },

  get: (id: string) => apiFetch<Offer>(`/offers/${id}`),
};

export const adminApi = {
  triggerIngestion: () => apiFetch("/admin/ingest", { method: "POST" }),

  moderateOffer: (offerId: string, isActive: boolean) =>
    apiFetch(`/admin/offers/${offerId}?is_active=${isActive}`, { method: "PATCH" }),

  listUsers: (page = 0) => apiFetch(`/admin/users?page=${page}`),
};
