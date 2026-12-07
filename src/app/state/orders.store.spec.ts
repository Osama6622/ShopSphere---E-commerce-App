import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { SEED_PRODUCTS } from '../core/mock-data/products.seed';
import { Order, OrderStatus } from '../core/models';
import { CatalogApiService } from '../core/services/catalog-api.service';
import { OrdersApiService } from '../core/services/orders-api.service';
import { CartStore } from './cart.store';
import { OrdersStore } from './orders.store';

describe('OrdersStore', () => {
  let cartStore: CartStore;
  let ordersStore: OrdersStore;

  beforeEach(() => {
    window.localStorage.clear();
    const ordersApiMock = {
      getOrders: vi.fn(() => of([])),
      createOrder: vi.fn(
        (payload: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) =>
          of<Order>({
            ...payload,
            id: 'ord-test-1',
            orderNumber: 'SS-2026-9999',
            createdAt: '2026-12-07T08:00:00Z',
            updatedAt: '2026-12-07T08:00:00Z',
          }),
      ),
      updateOrderStatus: vi.fn((id: string, status: OrderStatus) =>
        of<Order>({
          id,
          orderNumber: 'SS-2026-9999',
          userId: 'guest',
          customerName: 'Alex Morgan',
          customerEmail: 'guest@shopsphere.demo',
          items: [],
          shippingAddress: {
            label: 'Home',
            fullName: 'Alex Morgan',
            phone: '555-0100',
            street: '742 Market St',
            city: 'San Francisco',
            state: 'CA',
            postalCode: '94103',
            country: 'United States',
          },
          deliveryMethod: 'standard',
          paymentMethod: 'card',
          subtotal: 279,
          discount: 0,
          shipping: 0,
          tax: 22.32,
          total: 301.32,
          status,
          createdAt: '2026-12-07T08:00:00Z',
          updatedAt: '2026-12-07T08:05:00Z',
        }),
      ),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: OrdersApiService, useValue: ordersApiMock },
        { provide: CatalogApiService, useValue: {} },
      ],
    });

    cartStore = TestBed.inject(CartStore);
    ordersStore = TestBed.inject(OrdersStore);
  });

  it('places an order from cart items, clears the cart, and prepends the order', async () => {
    cartStore.addItem(SEED_PRODUCTS[0], 1);
    expect(cartStore.isEmpty()).toBe(false);

    const created = await ordersStore.placeOrder({
      shippingAddress: {
        label: 'Home',
        fullName: 'Alex Morgan',
        phone: '555-0100',
        street: '742 Market St',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94103',
        country: 'United States',
      },
      deliveryMethod: 'standard',
      paymentMethod: 'card',
      paymentLast4: '4242',
    });

    expect(created?.orderNumber).toBe('SS-2026-9999');
    expect(cartStore.isEmpty()).toBe(true);
    expect(ordersStore.orders().length).toBe(1);

    const updated = await ordersStore.updateStatus('ord-test-1', 'shipped');
    expect(updated).toBe(true);
    expect(ordersStore.orders()[0].status).toBe('shipped');
  });
});
