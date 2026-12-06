import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  Category,
  Order,
  OrderStatus,
  PaginatedResponse,
  Product,
  ProductSortOption,
  User,
} from '../models';
import { SEED_CATEGORIES } from '../mock-data/categories.seed';
import { SEED_COUPONS } from '../mock-data/coupons.seed';
import { SEED_ORDERS } from '../mock-data/orders.seed';
import { SEED_PRODUCTS } from '../mock-data/products.seed';
import { DEMO_CREDENTIALS, SEED_USERS } from '../mock-data/users.seed';
import { StorageService } from '../services/storage.service';

const KEYS = {
  products: 'mock_products',
  categories: 'mock_categories',
  orders: 'mock_orders',
  users: 'mock_users',
} as const;

function ok<T>(data: T, message?: string, status = 200) {
  const body: ApiResponse<T> = {
    data,
    message,
    timestamp: new Date().toISOString(),
  };
  return of(new HttpResponse({ status, body })).pipe(delay(environment.mockLatencyMs));
}

function fail(status: number, code: string, message: string) {
  return throwError(
    () =>
      new HttpErrorResponse({
        status,
        statusText: code,
        error: { status, code, message },
      }),
  ).pipe(delay(environment.mockLatencyMs));
}

function getEndpoint(req: HttpRequest<unknown>): string {
  const url = req.url.replace(environment.apiUrl, '');
  return url.split('?')[0];
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMockApi || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const storage = inject(StorageService);
  const endpoint = getEndpoint(req);
  const method = req.method.toUpperCase();

  const readProducts = (): Product[] => storage.get<Product[]>(KEYS.products, SEED_PRODUCTS);
  const saveProducts = (list: Product[]): void => storage.set(KEYS.products, list);

  const readCategories = (): Category[] =>
    storage.get<Category[]>(KEYS.categories, SEED_CATEGORIES);
  const saveCategories = (list: Category[]): void => storage.set(KEYS.categories, list);

  const readOrders = (): Order[] => storage.get<Order[]>(KEYS.orders, SEED_ORDERS);
  const saveOrders = (list: Order[]): void => storage.set(KEYS.orders, list);

  const readUsers = (): User[] => storage.get<User[]>(KEYS.users, SEED_USERS);
  const saveUsers = (list: User[]): void => storage.set(KEYS.users, list);

  // ---------------- PRODUCTS ----------------
  if (endpoint === '/products' && method === 'GET') {
    let items = [...readProducts()];
    const params = req.params;
    const search = (params.get('search') ?? '').trim().toLowerCase();
    const categoryId = params.get('categoryId');
    const brand = params.get('brand');
    const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : undefined;
    const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined;
    const minRating = params.get('minRating') ? Number(params.get('minRating')) : undefined;
    const tag = params.get('tag') as Product['tags'][number] | null;
    const sort = (params.get('sort') as ProductSortOption | null) ?? 'popularity';
    const page = Math.max(1, Number(params.get('page') ?? 1));
    const pageSize = Math.max(1, Number(params.get('pageSize') ?? 12));

    if (search) {
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.brand.toLowerCase().includes(search) ||
          p.categoryName.toLowerCase().includes(search) ||
          p.shortDescription.toLowerCase().includes(search),
      );
    }
    if (categoryId) {
      items = items.filter((p) => p.categoryId === categoryId);
    }
    if (brand) {
      items = items.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
    }
    if (minPrice !== undefined && !Number.isNaN(minPrice)) {
      items = items.filter((p) => (p.discountPrice ?? p.price) >= minPrice);
    }
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
      items = items.filter((p) => (p.discountPrice ?? p.price) <= maxPrice);
    }
    if (minRating !== undefined && !Number.isNaN(minRating)) {
      items = items.filter((p) => p.rating >= minRating);
    }
    if (tag) {
      items = items.filter((p) => p.tags.includes(tag));
    }

    items.sort((a, b) => {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;
      switch (sort) {
        case 'price-asc':
          return priceA - priceB;
        case 'price-desc':
          return priceB - priceA;
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'rating':
          return b.rating - a.rating;
        case 'popularity':
        default:
          return b.reviewCount - a.reviewCount;
      }
    });

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const paged: PaginatedResponse<Product> = {
      items: items.slice(start, start + pageSize),
      total,
      page: safePage,
      pageSize,
      totalPages,
    };

    return ok(paged);
  }

  if (endpoint.startsWith('/products/') && method === 'GET') {
    const identifier = endpoint.replace('/products/', '');
    const product = readProducts().find((p) => p.id === identifier || p.slug === identifier);
    if (!product) {
      return fail(404, 'PRODUCT_NOT_FOUND', 'The requested product could not be found.');
    }
    return ok(product);
  }

  if (endpoint === '/products' && method === 'POST') {
    const payload = req.body as Omit<Product, 'id' | 'createdAt' | 'reviews' | 'reviewCount'>;
    const newProduct: Product = {
      ...payload,
      id: `prod-${Date.now()}`,
      reviews: [],
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    saveProducts([newProduct, ...readProducts()]);
    return ok(newProduct, 'Product created', 201);
  }

  if (endpoint.startsWith('/products/') && method === 'PUT') {
    const id = endpoint.replace('/products/', '');
    const payload = req.body as Partial<Product>;
    const products = readProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      return fail(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
    }
    const updated: Product = { ...products[index], ...payload, id };
    products[index] = updated;
    saveProducts(products);
    return ok(updated, 'Product updated');
  }

  if (endpoint.startsWith('/products/') && method === 'DELETE') {
    const id = endpoint.replace('/products/', '');
    const products = readProducts();
    saveProducts(products.filter((p) => p.id !== id));
    return ok({ id }, 'Product deleted');
  }

  // ---------------- CATEGORIES ----------------
  if (endpoint === '/categories' && method === 'GET') {
    const products = readProducts();
    const categories = readCategories().map((cat) => ({
      ...cat,
      productCount: products.filter((p) => p.categoryId === cat.id).length,
    }));
    return ok(categories);
  }

  if (endpoint === '/categories' && method === 'POST') {
    const payload = req.body as Omit<Category, 'id'>;
    const created: Category = { ...payload, id: `cat-${Date.now()}` };
    saveCategories([...readCategories(), created]);
    return ok(created, 'Category created', 201);
  }

  if (endpoint.startsWith('/categories/') && method === 'PUT') {
    const id = endpoint.replace('/categories/', '');
    const payload = req.body as Partial<Category>;
    const list = readCategories();
    const idx = list.findIndex((c) => c.id === id);
    if (idx === -1) {
      return fail(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
    }
    list[idx] = { ...list[idx], ...payload, id };
    saveCategories(list);
    return ok(list[idx], 'Category updated');
  }

  if (endpoint.startsWith('/categories/') && method === 'DELETE') {
    const id = endpoint.replace('/categories/', '');
    saveCategories(readCategories().filter((c) => c.id !== id));
    return ok({ id }, 'Category deleted');
  }

  // ---------------- COUPONS ----------------
  if (endpoint.startsWith('/coupons/') && method === 'GET') {
    const code = endpoint.replace('/coupons/', '').trim().toUpperCase();
    const coupon = SEED_COUPONS.find((c) => c.code === code && c.active);
    if (!coupon) {
      return fail(404, 'COUPON_INVALID', 'Invalid or expired coupon code.');
    }
    return ok(coupon);
  }

  // ---------------- ORDERS ----------------
  if (endpoint === '/orders' && method === 'GET') {
    const userId = req.params.get('userId');
    let orders = readOrders();
    if (userId) {
      orders = orders.filter((o) => o.userId === userId);
    }
    orders = [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return ok(orders);
  }

  if (endpoint.startsWith('/orders/') && endpoint.endsWith('/status') && method === 'PATCH') {
    const id = endpoint.replace('/orders/', '').replace('/status', '');
    const { status } = req.body as { status: OrderStatus };
    const orders = readOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      return fail(404, 'ORDER_NOT_FOUND', 'Order not found.');
    }
    orders[idx] = { ...orders[idx], status, updatedAt: new Date().toISOString() };
    saveOrders(orders);
    return ok(orders[idx], 'Order status updated');
  }

  if (endpoint.startsWith('/orders/') && method === 'GET') {
    const id = endpoint.replace('/orders/', '');
    const order = readOrders().find((o) => o.id === id || o.orderNumber === id);
    if (!order) {
      return fail(404, 'ORDER_NOT_FOUND', 'Order not found.');
    }
    return ok(order);
  }

  if (endpoint === '/orders' && method === 'POST') {
    const order = req.body as Order;
    const created: Order = {
      ...order,
      id: `ord-${Date.now()}`,
      orderNumber: `SS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveOrders([created, ...readOrders()]);
    return ok(created, 'Order placed successfully', 201);
  }

  // ---------------- USERS & AUTH ----------------
  if (endpoint === '/users' && method === 'GET') {
    return ok(readUsers());
  }

  if (endpoint === '/auth/login' && method === 'POST') {
    const { email, password } = req.body as { email: string; password: string };
    const normalized = email.trim().toLowerCase();
    const user = readUsers().find((u) => u.email.toLowerCase() === normalized);

    if (!user || !password || password.length < 6) {
      return fail(
        401,
        'INVALID_CREDENTIALS',
        `Invalid email or password. Try ${DEMO_CREDENTIALS.customer.email} or ${DEMO_CREDENTIALS.admin.email}.`,
      );
    }

    return ok({
      user,
      token: `demo-token-${user.id}-${Date.now()}`,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    });
  }

  if (endpoint === '/auth/register' && method === 'POST') {
    const { firstName, lastName, email } = req.body as {
      firstName: string;
      lastName: string;
      email: string;
    };
    const users = readUsers();
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return fail(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }
    const created: User = {
      id: `usr-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalized,
      role: 'customer',
      createdAt: new Date().toISOString(),
      addresses: [],
    };
    saveUsers([...users, created]);
    return ok(
      {
        user: created,
        token: `demo-token-${created.id}-${Date.now()}`,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
      },
      'Account created',
      201,
    );
  }

  if (endpoint === '/auth/forgot-password' && method === 'POST') {
    return ok({ sent: true }, 'Password reset instructions sent to your email.');
  }

  if (endpoint === '/auth/reset-password' && method === 'POST') {
    return ok({ reset: true }, 'Your password has been updated.');
  }

  return fail(404, 'ENDPOINT_NOT_FOUND', `Mock API endpoint ${method} ${endpoint} not found.`);
};
