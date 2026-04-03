import { api } from './api';

type OrderStatus =
  | 'pending'
  | 'payment_pending'
  | 'payment_confirmed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'rejected'
  | 'refunded';

export type OrderCancellationReason =
  | 'changed_my_mind'
  | 'price_too_high'
  | 'ordered_by_mistake'
  | 'want_to_modify_order'
  | 'delivery_taking_too_long'
  | 'found_better_alternative'
  | 'other';

export const CUSTOMER_CANCELLATION_REASONS: OrderCancellationReason[] = [
  'changed_my_mind',
  'price_too_high',
  'ordered_by_mistake',
  'want_to_modify_order',
  'delivery_taking_too_long',
  'found_better_alternative',
  'other',
];

export const CANCELLABLE_ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'payment_pending',
  'payment_confirmed',
  'confirmed',
  'processing',
];

export interface CheckoutShippingAddressDto {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface CheckoutDto {
  paymentMethod: string;
  shippingAddress: CheckoutShippingAddressDto;
  notes?: string;
}

export interface UpdateOrderStatusDto {
  orderId: number;
  status: string;
}

export interface CancelOrderDto {
  reason: OrderCancellationReason;
  note?: string;
}

export interface OrderItemDto {
  productId: number;
  productName: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderSummaryDto {
  orderId: number;
  userId?: number;
  orderDate: string;
  status: OrderStatus;
  totalAmount: number;
  recognizedRevenue: number;
  paymentMethod: string;
  itemCount: number;
  cancellationReason?: string | null;
  cancellationNote?: string | null;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
}

export interface OrderShippingAddressDto {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface OrderDetailsDto {
  orderId: number;
  orderDate: string;
  status: OrderStatus;
  shippingDate?: string | null;
  totalAmount: number;
  paymentMethod: string;
  notes?: string;
  cancellationReason?: string | null;
  cancellationNote?: string | null;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
  shippingAddress?: OrderShippingAddressDto | null;
  items: OrderItemDto[];
}

const normalizeStatus = (status: string): OrderStatus => {
  const normalized = String(status || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  switch (normalized) {
    case 'payment_pending':
    case 'payment_confirmed':
    case 'confirmed':
    case 'processing':
    case 'shipped':
    case 'delivered':
    case 'cancelled':
    case 'rejected':
    case 'refunded':
      return normalized as OrderStatus;
    case 'pending':
    default:
      return 'pending';
  }
};

const normalizeOrderSummary = (order: OrderSummaryDto): OrderSummaryDto => ({
  ...order,
  status: normalizeStatus(order.status),
});

const normalizeOrderDetails = (order: OrderDetailsDto): OrderDetailsDto => ({
  ...order,
  status: normalizeStatus(order.status),
});

export const isOrderCancellable = (status: string): status is OrderStatus =>
  CANCELLABLE_ORDER_STATUSES.includes(normalizeStatus(status));

export const orderService = {
  async checkout(dto: CheckoutDto): Promise<OrderDetailsDto> {
    const res = await api.post<OrderDetailsDto>('/Order/Checkout', dto);
    return normalizeOrderDetails(res.data);
  },

  async getMyOrders(): Promise<OrderSummaryDto[]> {
    const res = await api.get<OrderSummaryDto[]>('/Order/MyOrders');
    return Array.isArray(res.data) ? res.data.map(normalizeOrderSummary) : [];
  },

  async getOrderById(id: number): Promise<OrderDetailsDto> {
    const res = await api.get<OrderDetailsDto>(`/Order/${id}`);
    return normalizeOrderDetails(res.data);
  },

  async cancelOrder(id: number, dto: CancelOrderDto): Promise<OrderDetailsDto> {
    const res = await api.post<OrderDetailsDto>(`/Order/${id}/Cancel`, dto);
    return normalizeOrderDetails(res.data);
  },

  async getAllOrders(): Promise<OrderSummaryDto[]> {
    const res = await api.get<OrderSummaryDto[]>('/Order/All');
    return Array.isArray(res.data) ? res.data.map(normalizeOrderSummary) : [];
  },

  async updateOrderStatus(dto: UpdateOrderStatusDto): Promise<void> {
    await api.put('/Order/UpdateStatus', dto);
  },
};
