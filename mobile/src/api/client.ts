import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { clearSession, readAccessToken, readRefreshToken, saveAccessToken } from '@/src/auth/session';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8080').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.request.use(async (config) => {
  const token = await readAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshTask: Promise<string | null> | null = null;

async function refreshAccessToken() {
  const refreshToken = await readRefreshToken();
  if (!refreshToken) return null;
  const response = await axios.post(`${API_URL}/api/v1/auth/refresh`, { refreshToken }, { timeout: 15000 });
  const accessToken = response.data?.data?.accessToken as string | undefined;
  if (!accessToken) return null;
  await saveAccessToken(accessToken);
  return accessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;
    const url = config?.url ?? '';
    const isAuthCall = url.includes('/api/v1/auth/');
    if (error.response?.status !== 401 || !config || config._retry || isAuthCall) {
      return Promise.reject(error);
    }
    config._retry = true;
    refreshTask ??= refreshAccessToken().finally(() => {
      refreshTask = null;
    });
    const accessToken = await refreshTask;
    if (!accessToken) {
      await clearSession();
      return Promise.reject(error);
    }
    config.headers.Authorization = `Bearer ${accessToken}`;
    return api(config);
  },
);

export function errorMessage(error: unknown) {
  if (!axios.isAxiosError(error)) return 'Something went wrong. Try again.';
  const data = error.response?.data as
    | { error?: { message?: string; details?: { message?: string }[] } }
    | undefined;
  const detail = data?.error?.details?.find((item) => item.message)?.message;
  if (detail) return detail;
  if (data?.error?.message) return data.error.message;
  if (!error.response) return 'Cannot reach BetterChoice. Start the API and check the phone can reach it.';
  return 'Request failed';
}
