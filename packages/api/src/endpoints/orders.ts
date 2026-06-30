import type { HttpClient } from '../types';
import type { Order } from '@bakeryos/types';

export function createOrdersApi(http: HttpClient) {
  return {
    list(params?: { status?: string; customerId?: string }) {
      const searchParams = new URLSearchParams();
      if (params?.status) searchParams.set('status', params.status);
      if (params?.customerId) searchParams.set('customerId', params.customerId);
      const qs = searchParams.toString();
      return http.get<Order[]>(`/api/orders${qs ? `?${qs}` : ''}`);
    },

    getById(id: string) {
      return http.get<Order>(`/api/orders/${id}`);
    },

    create(data: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) {
      return http.post<Order>('/api/orders', data);
    },

    updateStatus(id: string, status: string) {
      return http.patch<Order>(`/api/orders/${id}/status`, { status });
    },

    delete(id: string) {
      return http.delete<void>(`/api/orders/${id}`);
    },
  };
}
