import { CartItem, CartTotals, Coupon, DeliveryMethodId, Product, SelectedVariant } from '../../core/models';
import { environment } from '../../../environments/environment';

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getEffectiveUnitPrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  return product.discountPrice !== undefined && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
}

export function getDiscountPercentage(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (
    product.discountPrice === undefined ||
    product.discountPrice >= product.price ||
    product.price <= 0
  ) {
    return 0;
  }
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
}

export function buildCartItemKey(productId: string, variant?: SelectedVariant): string {
  const size = variant?.size?.trim() ?? '';
  const color = variant?.color?.trim() ?? '';
  return `${productId}::${size}::${color}`;
}

export function calculateCouponDiscount(subtotal: number, coupon: Coupon | null): number {
  if (!coupon || !coupon.active || subtotal <= 0 || subtotal < coupon.minSubtotal) {
    return 0;
  }
  const raw =
    coupon.type === 'percentage' ? subtotal * (coupon.value / 100) : Math.min(coupon.value, subtotal);
  return roundCurrency(Math.min(raw, subtotal));
}

export function calculateShippingCost(
  subtotalAfterDiscount: number,
  deliveryMethod: DeliveryMethodId,
): number {
  if (subtotalAfterDiscount <= 0 || deliveryMethod === 'pickup') {
    return 0;
  }
  if (deliveryMethod === 'express') {
    return environment.expressShippingFee;
  }
  return subtotalAfterDiscount >= environment.freeShippingThreshold
    ? 0
    : environment.standardShippingFee;
}

export function calculateCartTotals(
  items: readonly CartItem[],
  coupon: Coupon | null = null,
  deliveryMethod: DeliveryMethodId = 'standard',
): CartTotals {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = roundCurrency(
    items.reduce((acc, item) => acc + getEffectiveUnitPrice(item.product) * item.quantity, 0),
  );
  const discount = calculateCouponDiscount(subtotal, coupon);
  const taxableAmount = Math.max(0, roundCurrency(subtotal - discount));
  const shipping = calculateShippingCost(taxableAmount, deliveryMethod);
  const tax = roundCurrency(taxableAmount * environment.taxRate);
  const total = roundCurrency(taxableAmount + shipping + tax);
  const freeShippingRemaining =
    taxableAmount >= environment.freeShippingThreshold
      ? 0
      : roundCurrency(environment.freeShippingThreshold - taxableAmount);

  return {
    itemCount,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    freeShippingRemaining,
  };
}
