import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Category, PaginatedResponse, Product, ProductQueryParams } from '../core/models';
import { CatalogApiService } from '../core/services/catalog-api.service';

@Injectable({ providedIn: 'root' })
export class ProductsStore {
  private readonly catalogApi = inject(CatalogApiService);

  private readonly _allProducts = signal<Product[]>([]);
  private readonly _categories = signal<Category[]>([]);
  private readonly _catalogPage = signal<PaginatedResponse<Product>>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 9,
    totalPages: 1,
  });
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly allProducts = this._allProducts.asReadonly();
  readonly categories = this._categories.asReadonly();
  readonly catalogPage = this._catalogPage.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly brands = computed(() =>
    Array.from(new Set(this._allProducts().map((p) => p.brand))).sort(),
  );

  readonly bestSellers = computed(() =>
    this._allProducts().filter((p) => p.tags.includes('bestseller')).slice(0, 4),
  );
  readonly trending = computed(() =>
    this._allProducts().filter((p) => p.tags.includes('trending')).slice(0, 4),
  );
  readonly newArrivals = computed(() =>
    this._allProducts().filter((p) => p.tags.includes('new-arrival')).slice(0, 4),
  );
  readonly specialOffers = computed(() =>
    this._allProducts().filter((p) => p.tags.includes('special-offer')).slice(0, 4),
  );

  async loadOverview(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      const [productsRes, categories] = await Promise.all([
        firstValueFrom(this.catalogApi.getProducts({ page: 1, pageSize: 100 })),
        firstValueFrom(this.catalogApi.getCategories()),
      ]);
      this._allProducts.set(productsRes.items);
      this._categories.set(categories);
    } catch {
      this._error.set('Unable to load storefront catalog. Please try again.');
    } finally {
      this._loading.set(false);
    }
  }

  async loadCatalog(params: ProductQueryParams): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      if (this._categories().length === 0 || this._allProducts().length === 0) {
        const [allRes, cats] = await Promise.all([
          firstValueFrom(this.catalogApi.getProducts({ page: 1, pageSize: 100 })),
          firstValueFrom(this.catalogApi.getCategories()),
        ]);
        this._allProducts.set(allRes.items);
        this._categories.set(cats);
      }

      const pageRes = await firstValueFrom(
        this.catalogApi.getProducts({
          ...params,
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 9,
        }),
      );
      this._catalogPage.set(pageRes);
    } catch {
      this._error.set('Unable to load products right now.');
    } finally {
      this._loading.set(false);
    }
  }

  async getProductDetail(identifier: string): Promise<Product | null> {
    try {
      const product = await firstValueFrom(this.catalogApi.getProductByIdOrSlug(identifier));
      if (this._allProducts().length === 0) {
        const allRes = await firstValueFrom(
          this.catalogApi.getProducts({ page: 1, pageSize: 100 }),
        );
        this._allProducts.set(allRes.items);
      }
      return product;
    } catch {
      return null;
    }
  }

  getRelatedProducts(product: Product, limit = 4): Product[] {
    const sameCat = this._allProducts().filter(
      (p) => p.categoryId === product.categoryId && p.id !== product.id,
    );
    if (sameCat.length >= limit) {
      return sameCat.slice(0, limit);
    }
    const others = this._allProducts().filter(
      (p) => p.id !== product.id && !sameCat.some((s) => s.id === p.id),
    );
    return [...sameCat, ...others].slice(0, limit);
  }
}
