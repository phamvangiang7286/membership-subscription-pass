const isBrowser = typeof window !== 'undefined';
const baseURL = isBrowser ? '' : (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3003');

export type Envelope<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } };

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(`${baseURL}${url}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await res.json()) as Envelope<T>;
  if (!json.ok) throw new Error(json.error.message);
  return json.data;
}

export function apiGet<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const qs = params
    ? `?${new URLSearchParams(
        Object.entries(params).reduce<Record<string, string>>((acc, [k, v]) => {
          if (v !== undefined && v !== null) acc[k] = String(v);
          return acc;
        }, {}),
      ).toString()}`
    : '';
  return request<T>('GET', `${url}${qs}`);
}

export function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return request<T>('POST', url, body);
}

export function apiPatch<T>(url: string, body?: unknown): Promise<T> {
  return request<T>('PATCH', url, body);
}

export function apiPut<T>(url: string, body?: unknown): Promise<T> {
  return request<T>('PUT', url, body);
}

export function apiDelete<T>(url: string): Promise<T> {
  return request<T>('DELETE', url);
}
