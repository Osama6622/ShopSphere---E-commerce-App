import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse, Order, OrderStatus, User } from '../models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class OrdersApiService {
  private readonly api = inject(ApiClientService);

  getOrders(userId?: string): Observable<Order[]> {
    return this.api
      .get<ApiResponse<Order[]>>('/orders', userId ? { userId } : undefined)
      .pipe(map((res) => res.data));
  }

  getOrderById(id: string): Observable<Order> {
    return this.api
      .get<ApiResponse<Order>>(`/orders/${encodeURIComponent(id)}`)
      .pipe(map((res) => res.data));
  }

  createOrder(order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Observable<Order> {
    return this.api.post<ApiResponse<Order>>('/orders', order).pipe(map((res) => res.data));
  }

  updateOrderStatus(id: string, status: OrderStatus): Observable<Order> {
    return this.api
      .patch<ApiResponse<Order>>(`/orders/${encodeURIComponent(id)}/status`, { status })
      .pipe(map((res) => res.data));
  }

  getUsers(): Observable<User[]> {
    return this.api.get<ApiResponse<User[]>>('/users').pipe(map((res) => res.data));
  }
}
