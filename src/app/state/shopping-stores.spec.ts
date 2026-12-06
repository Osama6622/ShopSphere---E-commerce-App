import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { SEED_COUPONS } from '../core/mock-data/coupons.seed';
import { SEED_PRODUCTS } from '../core/mock-data/products.seed';
import { CatalogApiService } from '../core/services/catalog-api.service';
import { CartStore } from './cart.store';
import { WishlistStore } from './wishlist.store';

describe('CartStore & WishlistStore', () => {
  let cartStore: CartStore;
  let wishlistStore: WishlistStore;
  let catalogApiMock: { validateCoupon: ReturnType<typeof vi.fn> };

  const inStockProduct = SEED_PRODUCTS[0];
  const outOfStockProduct = SEED_PRODUCTS.find((p) => p.stock === 0)!;

  beforeEach(() => {
    window.localStorage.clear();
    catalogApiMock = {
      validateCoupon: vi.fn((code: string) => {
        const match = SEED_COUPONS.find((c) => c.code === code);
        return match ? of(match) : throwError(() => new Error('Invalid'));
      }),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: CatalogApiService, useValue: catalogApiMock }],
    });

    cartStore = TestBed.inject(CartStore);
    wishlistStore = TestBed.inject(WishlistStore);
  });

  it('adds items, increments quantities for matching variants, and blocks out-of-stock products', () => {
    expect(cartStore.isEmpty()).toBe(true);

    expect(cartStore.addItem(outOfStockProduct, 1)).toBe(false);
    expect(cartStore.isEmpty()).toBe(true);

    expect(cartStore.addItem(inStockProduct, 1, { color: 'Midnight Navy' })).toBe(true);
    expect(cartStore.addItem(inStockProduct, 2, { color: 'Midnight Navy' })).toBe(true);
    expect(cartStore.items().length).toBe(1);
    expect(cartStore.totals().itemCount).toBe(3);

    // Different variant creates a separate line item
    cartStore.addItem(inStockProduct, 1, { color: 'Obsidian' });
    expect(cartStore.items().length).toBe(2);
    expect(cartStore.totals().itemCount).toBe(4);
  });

  it('updates quantities, clamps to stock, and removes when set to 0', () => {
    cartStore.addItem(inStockProduct, 1);
    const key = cartStore.items()[0].itemKey;

    cartStore.updateQuantity(key, 999);
    expect(cartStore.items()[0].quantity).toBe(inStockProduct.stock);

    cartStore.updateQuantity(key, 0);
    expect(cartStore.isEmpty()).toBe(true);
  });

  it('applies valid coupons and rejects invalid ones', async () => {
    cartStore.addItem(inStockProduct, 1); // $279
    const ok = await cartStore.applyCouponCode('welcome10');
    expect(ok.success).toBe(true);
    expect(cartStore.coupon()?.code).toBe('WELCOME10');
    expect(cartStore.totals().discount).toBe(27.9);

    const bad = await cartStore.applyCouponCode('NOTREAL');
    expect(bad.success).toBe(false);
  });

  it('toggles wishlist items and moves them cleanly to the cart', () => {
    expect(wishlistStore.toggle(inStockProduct)).toBe(true);
    expect(wishlistStore.isInWishlist(inStockProduct.id)).toBe(true);
    expect(wishlistStore.count()).toBe(1);

    wishlistStore.moveToCart(inStockProduct);
    expect(wishlistStore.isEmpty()).toBe(true);
    expect(cartStore.totals().itemCount).toBe(1);
  });
});
