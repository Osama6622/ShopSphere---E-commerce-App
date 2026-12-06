import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  CartItem,
  Coupon,
  DeliveryMethodId,
  Product,
  SelectedVariant,
} from '../core/models';
import { CatalogApiService } from '../core/services/catalog-api.service';
import { NotificationService } from '../core/services/notification.service';
import { StorageService } from '../core/services/storage.service';
import { buildCartItemKey, calculateCartTotals } from '../shared/utils/cart-calculations.util';

interface PersistedCartState {
  items: CartItem[];
  coupon: Coupon | null;
  deliveryMethod: DeliveryMethodId;
}

const CART_STORAGE_KEY = 'cart';

@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly storage = inject(StorageService);
  private readonly catalogApi = inject(CatalogApiService);
  private readonly notifications = inject(NotificationService);

  private readonly initialState = this.storage.get<PersistedCartState>(CART_STORAGE_KEY, {
    items: [],
    coupon: null,
    deliveryMethod: 'standard',
  });

  private readonly _items = signal<CartItem[]>(this.initialState.items);
  private readonly _coupon = signal<Coupon | null>(this.initialState.coupon);
  private readonly _deliveryMethod = signal<DeliveryMethodId>(
    this.initialState.deliveryMethod ?? 'standard',
  );
  private readonly _couponLoading = signal(false);

  readonly items = this._items.asReadonly();
  readonly coupon = this._coupon.asReadonly();
  readonly deliveryMethod = this._deliveryMethod.asReadonly();
  readonly couponLoading = this._couponLoading.asReadonly();

  readonly totals = computed(() =>
    calculateCartTotals(this._items(), this._coupon(), this._deliveryMethod()),
  );
  readonly isEmpty = computed(() => this._items().length === 0);

  addItem(product: Product, quantity = 1, selectedVariant?: SelectedVariant): boolean {
    if (product.stock <= 0) {
      this.notifications.warning('Out of stock', `${product.name} is currently unavailable.`);
      return false;
    }

    const safeQty = Math.max(1, quantity);
    const itemKey = buildCartItemKey(product.id, selectedVariant);
    const existing = this._items().find((i) => i.itemKey === itemKey);

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + safeQty);
      this._items.update((list) =>
        list.map((i) => (i.itemKey === itemKey ? { ...i, quantity: nextQty } : i)),
      );
    } else {
      const clampedQty = Math.min(product.stock, safeQty);
      this._items.update((list) => [
        ...list,
        { itemKey, product, quantity: clampedQty, selectedVariant },
      ]);
    }

    this.persist();
    this.notifications.success('Added to cart', `${product.name} has been added to your cart.`);
    return true;
  }

  updateQuantity(itemKey: string, quantity: number): void {
    const target = this._items().find((i) => i.itemKey === itemKey);
    if (!target) {
      return;
    }
    if (quantity <= 0) {
      this.removeItem(itemKey);
      return;
    }
    const clamped = Math.min(Math.max(1, quantity), Math.max(1, target.product.stock));
    this._items.update((list) =>
      list.map((i) => (i.itemKey === itemKey ? { ...i, quantity: clamped } : i)),
    );
    this.persist();
  }

  removeItem(itemKey: string): void {
    const target = this._items().find((i) => i.itemKey === itemKey);
    this._items.update((list) => list.filter((i) => i.itemKey !== itemKey));
    if (this._items().length === 0) {
      this._coupon.set(null);
    }
    this.persist();
    if (target) {
      this.notifications.info('Removed from cart', target.product.name);
    }
  }

  setDeliveryMethod(method: DeliveryMethodId): void {
    this._deliveryMethod.set(method);
    this.persist();
  }

  async applyCouponCode(code: string): Promise<{ success: boolean; message: string }> {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      return { success: false, message: 'Please enter a coupon code.' };
    }

    this._couponLoading.set(true);
    try {
      const coupon = await firstValueFrom(this.catalogApi.validateCoupon(trimmed));
      const subtotal = this.totals().subtotal;
      if (subtotal < coupon.minSubtotal) {
        const message = `Code ${coupon.code} requires a minimum subtotal of $${coupon.minSubtotal.toFixed(2)}.`;
        this.notifications.warning('Minimum not met', message);
        return { success: false, message };
      }

      this._coupon.set(coupon);
      this.persist();
      this.notifications.success('Coupon applied', `${coupon.code}: ${coupon.description}`);
      return { success: true, message: coupon.description };
    } catch {
      const message = `Coupon "${trimmed}" is invalid or expired.`;
      this.notifications.error('Invalid coupon', message);
      return { success: false, message };
    } finally {
      this._couponLoading.set(false);
    }
  }

  removeCoupon(): void {
    this._coupon.set(null);
    this.persist();
    this.notifications.info('Coupon removed');
  }

  clear(): void {
    this._items.set([]);
    this._coupon.set(null);
    this._deliveryMethod.set('standard');
    this.persist();
  }

  private persist(): void {
    this.storage.set<PersistedCartState>(CART_STORAGE_KEY, {
      items: this._items(),
      coupon: this._coupon(),
      deliveryMethod: this._deliveryMethod(),
    });
  }
}
