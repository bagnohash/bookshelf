import axios from 'axios';

export const TOKEN_KEY = 'bookshelf-token';
export const USER_KEY = 'bookshelf-user';

export const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    if (typeof data?.message === 'string' && data.message) return data.message;
    if (Array.isArray(data?.message) && data.message.length) return data.message.join('. ');
    if (error.response?.status === 401) return 'Sesja wygasła. Zaloguj się ponownie.';
  }
  return fallback;
}

export function saveSession(token: string, user: unknown): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
