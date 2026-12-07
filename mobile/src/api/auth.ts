import { api } from '@/src/api/client';
import type { AuthPayload, User } from '@/src/api/types';
import { saveSession, clearSession } from '@/src/auth/session';

export async function login(email: string, password: string) {
  const response = await api.post<{ data: AuthPayload }>('/api/v1/auth/login', { email, password });
  const payload = response.data.data;
  await saveSession(payload.accessToken, payload.refreshToken);
  return payload.user;
}

export async function register(fullName: string, email: string, password: string) {
  const response = await api.post<{ data: AuthPayload }>('/api/v1/auth/register', {
    fullName,
    email,
    password,
  });
  const payload = response.data.data;
  await saveSession(payload.accessToken, payload.refreshToken);
  return payload.user;
}

export async function fetchMe() {
  const response = await api.get<{ data: User }>('/api/v1/auth/me');
  return response.data.data;
}

export async function logout() {
  await clearSession();
}
