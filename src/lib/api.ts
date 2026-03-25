export const USE_MOCK = !import.meta.env.VITE_API_URL; // Usa mock apenas quando não há URL de API configurada

export const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = sessionStorage.getItem("reconhece:token");

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json?.error?.message ?? `HTTP ${res.status}`);
  }

  return (json.data ?? json) as T;
}

export async function apiFetchPaginated<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T[]; meta: { total: number; page: number; limit: number; totalPages: number } }> {
  const token = sessionStorage.getItem("reconhece:token");

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json?.error?.message ?? `HTTP ${res.status}`);
  }

  return { data: json.data ?? [], meta: json.meta };
}

export function mockDelay(ms = 300) {
  return new Promise((r) => setTimeout(r, ms));
}
