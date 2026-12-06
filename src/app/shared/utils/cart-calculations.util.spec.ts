import {
  buildCartItemKey,
  calculateCartTotals,
  calculateCouponDiscount,
  calculateShippingCost,
  getDiscountPercentage,
  getEffectiveUnitPrice,
} from './cart-calculations.util';
import { CartItem, Coupon, Product } from '../../core/models';

const mockProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'p-1',
  sku: 'SKU-1',
  slug: 'test-product',
  name: 'Test Product',
  brand: 'ShopSphere',
  categoryId: 'cat-1',
  categoryName: 'Electronics',
  shortDescription: 'Short desc',
  description: 'Full desc',
  price: 100,
  images: [],
  rating: 4.5,
  reviewCount: 10,
  reviews: [],
  stock: 10,
  tags: [],
  featured: false,
  createdAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

describe('cart-calculations.util', () => {
  it('computes effective unit price using discountPrice when lower than price', () => {
    expect(getEffectiveUnitPrice({ price: 100, discountPrice: 80 })).toBe(80);
    expect(getEffectiveUnitPrice({ price: 100 })).toBe(100);
    expect(getEffectiveUnitPrice({ price: 100, discountPrice: 120 })).toBe(100);
  });

  it('computes discount percentage accurately', () => {
    expect(getDiscountPercentage({ price: 200, discountPrice: 150 })).toBe(25);
    expect(getDiscountPercentage({ price: 200 })).toBe(0);
  });

  it('builds unique item keys for product variants', () => {
    expect(buildCartItemKey('p1', { size: 'M', color: 'Navy' })).toBe('p1::M::Navy');
    expect(buildCartItemKey('p1')).toBe('p1::::');
  });

  it('applies percentage and fixed coupons only when minimum subtotal is met', () => {
    const pctCoupon: Coupon = {
      code: 'SAVE10',
      type: 'percentage',
      value: 10,
      minSubtotal: 50,
      description: '10% off',
      active: true,
    };
    const fixedCoupon: Coupon = {
      code: 'FLAT25',
      type: 'fixed',
      value: 25,
      minSubtotal: 100,
      description: '$25 off',
      active: true,
    };

    expect(calculateCouponDiscount(40, pctCoupon)).toBe(0);
    expect(calculateCouponDiscount(100, pctCoupon)).toBe(10);
    expect(calculateCouponDiscount(99, fixedCoupon)).toBe(0);
    expect(calculateCouponDiscount(150, fixedCoupon)).toBe(25);
  });

  it('calculates shipping based on delivery method and free shipping threshold', () => {
    expect(calculateShippingCost(80, 'standard')).toBe(9.99);
    expect(calculateShippingCost(120, 'standard')).toBe(0);
    expect(calculateShippingCost(200, 'express')).toBe(19.99);
    expect(calculateShippingCost(50, 'pickup')).toBe(0);
    expect(calculateShippingCost(0, 'standard')).toBe(0);
  });

  it('calculates full cart totals including discount, shipping, tax, and free-shipping remaining', () => {
    const items: CartItem[] = [
      {
        itemKey: 'p-1::::',
        product: mockProduct({ price: 100, discountPrice: 80 }),
        quantity: 2,
      },
    ];
    const coupon: Coupon = {
      code: 'WELCOME10',
      type: 'percentage',
      value: 10,
      minSubtotal: 50,
      description: '10% off',
      active: true,
    };

    // Subtotal: 160, Discount: 16, Taxable: 144 (>= 120 -> free standard shipping)
    // Tax (8%): 11.52, Total: 155.52
    const totals = calculateCartTotals(items, coupon, 'standard');
    expect(totals.itemCount).toBe(2);
    expect(totals.subtotal).toBe(160);
    expect(totals.discount).toBe(16);
    expect(totals.shipping).toBe(0);
    expect(totals.tax).toBe(11.52);
    expect(totals.total).toBe(155.52);
    expect(totals.freeShippingRemaining).toBe(0);
  });
});
