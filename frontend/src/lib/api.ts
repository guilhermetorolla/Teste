export const USE_MOCK = false;

export const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

/**
 * Wrapper de fetch com token JWT automático.
 * Desempacota o envelope { success, data } que o backend retorna.
 */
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

  // Backend retorna { success: true, data: T } ou { success: true, data: [], meta: {} }
  return (json.data ?? json) as T;
}

/**
 * Versão paginada — retorna { data, meta }
 */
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
