const TOKEN_KEY = 'smart_learn_token';
const OFFLINE_QUEUE_KEY = 'smart_learn_offline_attempts';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }

  // Cache GET responses for offline-friendly viewing
  if (!options.method || options.method === 'GET') {
    try {
      localStorage.setItem(`smart_learn_cache_${path}`, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  return data as T;
}

export function getCachedResponse<T>(path: string): T | null {
  try {
    const raw = localStorage.getItem(`smart_learn_cache_${path}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function queueOfflineAttempt(payload: unknown): void {
  try {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]') as unknown[];
    existing.push(payload);
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore
  }
}

export async function flushOfflineAttempts(): Promise<void> {
  try {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]') as unknown[];
    if (existing.length === 0) return;
    const remaining: unknown[] = [];
    for (const item of existing) {
      try {
        await apiRequest('/api/learning/attempt', {
          method: 'POST',
          body: JSON.stringify(item),
        });
      } catch {
        remaining.push(item);
      }
    }
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
  } catch {
    // Ignore
  }
}
