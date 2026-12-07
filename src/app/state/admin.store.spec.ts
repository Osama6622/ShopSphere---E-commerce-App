import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { SEED_CATEGORIES } from '../core/mock-data/categories.seed';
import { SEED_ORDERS } from '../core/mock-data/orders.seed';
import { SEED_PRODUCTS } from '../core/mock-data/products.seed';
import { SEED_USERS } from '../core/mock-data/users.seed';
import { OrderStatus, Product } from '../core/models';
import { CatalogApiService } from '../core/services/catalog-api.service';
import { OrdersApiService } from '../core/services/orders-api.service';
import { AdminStore } from './admin.store';

describe('AdminStore', () => {
  let store: AdminStore;

  beforeEach(() => {
    const catalogApiMock = {
      getProducts: vi.fn(() =>
        of({
          items: SEED_PRODUCTS,
          total: SEED_PRODUCTS.length,
          page: 1,
          pageSize: 200,
          totalPages: 1,
        }),
      ),
      getCategories: vi.fn(() => of(SEED_CATEGORIES)),
      createProduct: vi.fn((payload: Omit<Product, 'id' | 'createdAt' | 'reviews' | 'reviewCount'>) =>
        of({
          ...payload,
          id: 'prod-new',
          reviews: [],
          reviewCount: 0,
          createdAt: '2026-12-06T00:00:00Z',
        }),
      ),
      deleteProduct: vi.fn((id: string) => of({ id })),
    };

    const ordersApiMock = {
      getOrders: vi.fn(() => of(SEED_ORDERS)),
      getUsers: vi.fn(() => of(SEED_USERS)),
      updateOrderStatus: vi.fn((id: string, status: OrderStatus) => {
        const match = SEED_ORDERS.find((o) => o.id === id)!;
        return of({ ...match, status });
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: CatalogApiService, useValue: catalogApiMock },
        { provide: OrdersApiService, useValue: ordersApiMock },
      ],
    });

    store = TestBed.inject(AdminStore);
  });

  it('loads dashboard data and computes revenue, orders, and low-stock KPIs', async () => {
    await store.loadDashboardData();

    expect(store.products().length).toBe(SEED_PRODUCTS.length);
    expect(store.totalOrders()).toBe(SEED_ORDERS.length);
    expect(store.totalRevenue()).toBeGreaterThan(0);
    expect(store.customerCount()).toBe(3);
    expect(store.lowStockProducts().some((p) => p.stock === 0)).toBe(true);
  });

  it('creates and deletes products and updates order status reactively', async () => {
    await store.loadDashboardData();
    const initialCount = store.products().length;

    const created = await store.createProduct({
      sku: 'TEST-99',
      slug: 'test-item',
      name: 'Test Item',
      brand: 'ShopSphere',
      categoryId: 'cat-electronics',
      categoryName: 'Electronics',
      shortDescription: 'Short',
      description: 'Long',
      price: 199,
      images: ['https://example.com/img.jpg'],
      rating: 4.8,
      stock: 10,
      tags: ['new-arrival'],
      featured: true,
    });

    expect(created?.id).toBe('prod-new');
    expect(store.products().length).toBe(initialCount + 1);

    await store.deleteProduct('prod-new');
    expect(store.products().length).toBe(initialCount);

    const updated = await store.updateOrderStatus(SEED_ORDERS[0].id, 'processing');
    expect(updated).toBe(true);
    expect(store.orders().find((o) => o.id === SEED_ORDERS[0].id)?.status).toBe('processing');
  });
});
