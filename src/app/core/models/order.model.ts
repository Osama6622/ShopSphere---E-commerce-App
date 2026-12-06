import { DeliveryMethodId, SelectedVariant } from './cart.model';
import { Address } from './user.model';

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethodType = 'card' | 'paypal' | 'apple-pay' | 'cod';

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  selectedVariant?: SelectedVariant;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodType;
  paymentLast4?: string;
  couponCode?: string;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodType;
  paymentLast4?: string;
  couponCode?: string;
}
