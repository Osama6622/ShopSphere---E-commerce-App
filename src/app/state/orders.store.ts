import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CreateOrderPayload, Order, OrderItem, OrderStatus } from '../core/models';
import { NotificationService } from '../core/services/notification.service';
import { OrdersApiService } from '../core/services/orders-api.service';
import { getEffectiveUnitPrice } from '../shared/utils/cart-calculations.util';
import { AuthStore } from './auth.store';
import { CartStore } from './cart.store';

@Injectable({ providedIn: 'root' })
export class OrdersStore {
  private readonly ordersApi = inject(OrdersApiService);
  private readonly authStore = inject(AuthStore);
  private readonly cartStore = inject(CartStore);
  private readonly notifications = inject(NotificationService);

  private readonly _orders = signal<Order[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly orders = this._orders.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  async loadUserOrders(): Promise<void> {
    const user = this.authStore.user();
    if (!user) {
      this._orders.set([]);
      return;
    }
    this._loading.set(true);
    this._error.set(null);
    try {
      const list = await firstValueFrom(this.ordersApi.getOrders(user.id));
      this._orders.set(list);
    } catch {
      this._error.set('Unable to load order history.');
    } finally {
      this._loading.set(false);
    }
  }

  async loadAllOrders(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      const list = await firstValueFrom(this.ordersApi.getOrders());
      this._orders.set(list);
    } catch {
      this._error.set('Unable to load orders.');
    } finally {
      this._loading.set(false);
    }
  }

  async getOrderById(id: string): Promise<Order | null> {
    try {
      return await firstValueFrom(this.ordersApi.getOrderById(id));
    } catch {
      return null;
    }
  }

  async placeOrder(payload: CreateOrderPayload): Promise<Order | null> {
    const cartItems = this.cartStore.items();
    if (cartItems.length === 0) {
      return null;
    }

    const user = this.authStore.user();
    const totals = this.cartStore.totals();

    const items: OrderItem[] = cartItems.map((ci) => {
      const unitPrice = getEffectiveUnitPrice(ci.product);
      return {
        productId: ci.product.id,
        productName: ci.product.name,
        productImage: ci.product.images[0] ?? '',
        sku: ci.product.sku,
        unitPrice,
        quantity: ci.quantity,
        selectedVariant: ci.selectedVariant,
        lineTotal: unitPrice * ci.quantity,
      };
    });

    this._loading.set(true);
    try {
      const created = await firstValueFrom(
        this.ordersApi.createOrder({
          userId: user?.id ?? 'guest',
          customerName: user ? `${user.firstName} ${user.lastName}` : payload.shippingAddress.fullName,
          customerEmail: user?.email ?? 'guest@shopsphere.demo',
          items,
          shippingAddress: payload.shippingAddress,
          deliveryMethod: payload.deliveryMethod,
          paymentMethod: payload.paymentMethod,
          paymentLast4: payload.paymentLast4,
          couponCode: payload.couponCode ?? this.cartStore.coupon()?.code,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shipping: totals.shipping,
          tax: totals.tax,
          total: totals.total,
          status: 'pending',
        }),
      );
      this._orders.update((list) => [created, ...list]);
      this.cartStore.clear();
      this.notifications.success('Order confirmed', `Order ${created.orderNumber} placed!`);
      return created;
    } catch {
      return null;
    } finally {
      this._loading.set(false);
    }
  }

  async updateStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    try {
      const updated = await firstValueFrom(this.ordersApi.updateOrderStatus(orderId, status));
      this._orders.update((list) => list.map((o) => (o.id === orderId ? updated : o)));
      this.notifications.success('Status updated', `Order ${updated.orderNumber} is now ${status}.`);
      return true;
    } catch {
      return false;
    }
  }
}
