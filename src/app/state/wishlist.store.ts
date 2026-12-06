import { computed, inject, Injectable, signal } from '@angular/core';
import { Product } from '../core/models';
import { NotificationService } from '../core/services/notification.service';
import { StorageService } from '../core/services/storage.service';
import { CartStore } from './cart.store';

const WISHLIST_STORAGE_KEY = 'wishlist';

@Injectable({ providedIn: 'root' })
export class WishlistStore {
  private readonly storage = inject(StorageService);
  private readonly notifications = inject(NotificationService);
  private readonly cartStore = inject(CartStore);

  private readonly _items = signal<Product[]>(
    this.storage.get<Product[]>(WISHLIST_STORAGE_KEY, []),
  );

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);
  readonly isEmpty = computed(() => this._items().length === 0);
  private readonly idSet = computed(() => new Set(this._items().map((p) => p.id)));

  isInWishlist(productId: string): boolean {
    return this.idSet().has(productId);
  }

  toggle(product: Product): boolean {
    if (this.isInWishlist(product.id)) {
      this.remove(product.id);
      return false;
    }
    this._items.update((list) => [product, ...list]);
    this.persist();
    this.notifications.success('Saved to wishlist', product.name);
    return true;
  }

  remove(productId: string): void {
    const existing = this._items().find((p) => p.id === productId);
    this._items.update((list) => list.filter((p) => p.id !== productId));
    this.persist();
    if (existing) {
      this.notifications.info('Removed from wishlist', existing.name);
    }
  }

  moveToCart(product: Product): void {
    const added = this.cartStore.addItem(product, 1, {
      size: product.variants?.sizes?.[0],
      color: product.variants?.colors?.[0]?.name,
    });
    if (added) {
      this._items.update((list) => list.filter((p) => p.id !== product.id));
      this.persist();
    }
  }

  clear(): void {
    this._items.set([]);
    this.persist();
  }

  private persist(): void {
    this.storage.set<Product[]>(WISHLIST_STORAGE_KEY, this._items());
  }
}
