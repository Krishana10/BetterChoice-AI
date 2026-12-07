import { api } from '@/src/api/client';
import type {
  AnalyzeResult,
  Deal,
  Offer,
  Page,
  PriceAlert,
  PriceHistory,
  ProductDetail,
  ProductSummary,
  WishlistItem,
} from '@/src/api/types';

export async function searchProducts(query: string) {
  const response = await api.get<{ data: Page<ProductSummary> }>('/api/v1/products', {
    params: { search: query || undefined, size: 20 },
  });
  return response.data.data;
}

export async function getProduct(id: string) {
  const response = await api.get<{ data: ProductDetail }>(`/api/v1/products/${id}`);
  return response.data.data;
}

export async function getDeals() {
  const response = await api.get<{ data: Deal[] }>('/api/v1/deals', { params: { size: 8 } });
  return response.data.data;
}

export async function getOffers(productId: string) {
  const response = await api.get<{ data: Offer[] }>(`/api/v1/products/${productId}/offers`);
  return response.data.data;
}

export async function getPriceHistory(productId: string) {
  const response = await api.get<{ data: PriceHistory }>(`/api/v1/products/${productId}/price-history`);
  return response.data.data;
}

export async function analyzeUrl(url: string) {
  const response = await api.post<{ data: AnalyzeResult }>('/api/v1/products/analyze-url', { url });
  return response.data.data;
}

export async function getWishlist() {
  const response = await api.get<{ data: WishlistItem[] }>('/api/v1/wishlist');
  return response.data.data;
}

export async function addWishlist(productId: string) {
  const response = await api.post<{ data: WishlistItem }>('/api/v1/wishlist', { productId });
  return response.data.data;
}

export async function removeWishlist(productId: string) {
  await api.delete(`/api/v1/wishlist/${productId}`);
}

export async function getAlerts() {
  const response = await api.get<{ data: PriceAlert[] }>('/api/v1/price-alerts');
  return response.data.data;
}

export async function saveAlert(productId: string, targetPrice: number) {
  const response = await api.post<{ data: PriceAlert }>('/api/v1/price-alerts', { productId, targetPrice });
  return response.data.data;
}

export async function removeAlert(id: string) {
  await api.delete(`/api/v1/price-alerts/${id}`);
}
