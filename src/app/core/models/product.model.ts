export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  icon: string;
  featured: boolean;
  productCount?: number;
}

export interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface ProductVariantOptions {
  sizes?: string[];
  colors?: { name: string; hex: string }[];
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice?: number;
  images: string[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  stock: number;
  variants?: ProductVariantOptions;
  tags: ('bestseller' | 'trending' | 'new-arrival' | 'special-offer')[];
  featured: boolean;
  createdAt: string;
}

export type ProductSortOption =
  | 'popularity'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'rating';

export interface ProductQueryParams {
  search?: string;
  categoryId?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  tag?: Product['tags'][number];
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}
