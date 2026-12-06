import { Product } from './product.model';

export interface SelectedVariant {
  size?: string;
  color?: string;
}

export interface CartItem {
  itemKey: string;
  product: Product;
  quantity: number;
  selectedVariant?: SelectedVariant;
}

export interface Coupon {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSubtotal: number;
  description: string;
  active: boolean;
}

export type DeliveryMethodId = 'standard' | 'express' | 'pickup';

export interface DeliveryMethod {
  id: DeliveryMethodId;
  name: string;
  description: string;
  estimatedDays: string;
  cost: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
}
