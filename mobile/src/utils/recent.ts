import * as SecureStore from 'expo-secure-store';

const KEY = 'bc_recent_products';

export type RecentProduct = {
  id: string;
  name: string;
  brand?: string | null;
  price?: number | null;
  currency?: string;
};

export async function loadRecent(): Promise<RecentProduct[]> {
  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as RecentProduct[];
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export async function rememberProduct(product: RecentProduct) {
  const current = await loadRecent();
  const next = [product, ...current.filter((item) => item.id !== product.id)].slice(0, 6);
  await SecureStore.setItemAsync(KEY, JSON.stringify(next));
}
