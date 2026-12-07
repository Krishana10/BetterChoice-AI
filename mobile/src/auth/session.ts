import * as SecureStore from 'expo-secure-store';

const ACCESS = 'bc_access_token';
const REFRESH = 'bc_refresh_token';

type Listener = (signedIn: boolean) => void;
const listeners = new Set<Listener>();

export function onSessionEnd(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function readAccessToken() {
  return SecureStore.getItemAsync(ACCESS);
}

export async function readRefreshToken() {
  return SecureStore.getItemAsync(REFRESH);
}

export async function saveSession(accessToken: string, refreshToken: string) {
  await SecureStore.setItemAsync(ACCESS, accessToken);
  await SecureStore.setItemAsync(REFRESH, refreshToken);
}

export async function saveAccessToken(accessToken: string) {
  await SecureStore.setItemAsync(ACCESS, accessToken);
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(ACCESS);
  await SecureStore.deleteItemAsync(REFRESH);
  listeners.forEach((listener) => listener(false));
}
