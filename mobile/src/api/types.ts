export type User = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl?: string | null;
};

export type AuthPayload = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
};

export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type ProductSummary = {
  id: string;
  name: string;
  brand?: string | null;
  basePrice?: number | null;
  currency: string;
  imageUrl?: string | null;
  ratingAvg: number;
  reviewCount: number;
  categoryName?: string | null;
};

export type ProductAttribute = {
  key: string;
  value: string;
};

export type ProductDetail = ProductSummary & {
  description?: string | null;
  attributes: ProductAttribute[];
};

export type Offer = {
  id: string;
  marketplaceCode: string;
  marketplaceName: string;
  url?: string | null;
  price: number;
  currency: string;
  availability: string;
  seller?: string | null;
};

export type PriceHistory = {
  lowest?: number | null;
  highest?: number | null;
  current?: number | null;
  currency: string;
  points: { price: number; recordedAt: string }[];
};

export type Deal = {
  productId: string;
  name: string;
  brand?: string | null;
  imageUrl?: string | null;
  price: number;
  currency: string;
  ratingAvg: number;
  marketplaceName: string;
  offerCount: number;
};

export type WishlistItem = {
  id: string;
  productId: string;
  name: string;
  brand?: string | null;
  imageUrl?: string | null;
  price?: number | null;
  currency: string;
  createdAt: string;
};

export type PriceAlert = {
  id: string;
  productId: string;
  name: string;
  imageUrl?: string | null;
  targetPrice: number;
  currentPrice?: number | null;
  currency: string;
  active: boolean;
  reached: boolean;
  createdAt: string;
};

export type AnalyzeResult = {
  marketplaceCode?: string | null;
  externalId?: string | null;
  productId: string;
  name: string;
};
