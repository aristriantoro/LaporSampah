import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 30_000,
});

function readCookie(name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

let inMemoryCsrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  inMemoryCsrfToken = token;
}

export async function ensureCsrfToken(): Promise<string> {
  const fromCookie = readCookie('laporsampah_csrf');
  if (fromCookie) {
    inMemoryCsrfToken = fromCookie;
    return fromCookie;
  }
  if (inMemoryCsrfToken) return inMemoryCsrfToken;

  const res = await api.get<{ csrfToken: string }>('/auth/csrf');
  inMemoryCsrfToken = res.data.csrfToken;
  return res.data.csrfToken;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (['post', 'patch', 'put', 'delete'].includes(method)) {
    const token = readCookie('laporsampah_csrf') || inMemoryCsrfToken || (await ensureCsrfToken());
    config.headers.set('X-CSRF-Token', token);
  }
  return config;
});

export function extractApiError(err: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (axios.isAxiosError(err)) {
    const msg = err.response?.data?.error;
    if (typeof msg === 'string' && msg.trim().length > 0) {
      return msg;
    }
  }
  return fallback;
}
