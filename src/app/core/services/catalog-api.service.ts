import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  ApiResponse,
  Category,
  Coupon,
  PaginatedResponse,
  Product,
  ProductQueryParams,
} from '../models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly api = inject(ApiClientService);

  getProducts(params?: ProductQueryParams): Observable<PaginatedResponse<Product>> {
    return this.api
      .get<ApiResponse<PaginatedResponse<Product>>>('/products', {
        search: params?.search,
        categoryId: params?.categoryId,
        brand: params?.brand,
        minPrice: params?.minPrice,
        maxPrice: params?.maxPrice,
        minRating: params?.minRating,
        tag: params?.tag,
        sort: params?.sort,
        page: params?.page,
        pageSize: params?.pageSize,
      })
      .pipe(map((res) => res.data));
  }

  getProductByIdOrSlug(identifier: string): Observable<Product> {
    return this.api
      .get<ApiResponse<Product>>(`/products/${encodeURIComponent(identifier)}`)
      .pipe(map((res) => res.data));
  }

  getCategories(): Observable<Category[]> {
    return this.api.get<ApiResponse<Category[]>>('/categories').pipe(map((res) => res.data));
  }

  validateCoupon(code: string): Observable<Coupon> {
    return this.api
      .get<ApiResponse<Coupon>>(`/coupons/${encodeURIComponent(code.trim().toUpperCase())}`)
      .pipe(map((res) => res.data));
  }

  createProduct(
    payload: Omit<Product, 'id' | 'createdAt' | 'reviews' | 'reviewCount'>,
  ): Observable<Product> {
    return this.api.post<ApiResponse<Product>>('/products', payload).pipe(map((res) => res.data));
  }

  updateProduct(id: string, payload: Partial<Product>): Observable<Product> {
    return this.api
      .put<ApiResponse<Product>>(`/products/${encodeURIComponent(id)}`, payload)
      .pipe(map((res) => res.data));
  }

  deleteProduct(id: string): Observable<{ id: string }> {
    return this.api
      .delete<ApiResponse<{ id: string }>>(`/products/${encodeURIComponent(id)}`)
      .pipe(map((res) => res.data));
  }

  createCategory(payload: Omit<Category, 'id'>): Observable<Category> {
    return this.api
      .post<ApiResponse<Category>>('/categories', payload)
      .pipe(map((res) => res.data));
  }

  updateCategory(id: string, payload: Partial<Category>): Observable<Category> {
    return this.api
      .put<ApiResponse<Category>>(`/categories/${encodeURIComponent(id)}`, payload)
      .pipe(map((res) => res.data));
  }

  deleteCategory(id: string): Observable<{ id: string }> {
    return this.api
      .delete<ApiResponse<{ id: string }>>(`/categories/${encodeURIComponent(id)}`)
      .pipe(map((res) => res.data));
  }
}
