import type { HttpClient } from '../types';
import type { Customer, Order } from '@bakeryos/types';

export function createCustomersApi(http: HttpClient) {
  return {
    list(params?: { search?: string }) {
      const searchParams = new URLSearchParams();
      if (params?.search) searchParams.set('search', params.search);
      const qs = searchParams.toString();
      return http.get<Customer[]>(`/api/customers${qs ? `?${qs}` : ''}`);
    },

    getById(id: string) {
      return http.get<Customer>(`/api/customers/${id}`);
    },

    create(data: Omit<Customer, 'id' | 'createdAt'>) {
      return http.post<Customer>('/api/customers', data);
    },

    update(id: string, data: Partial<Customer>) {
      return http.put<Customer>(`/api/customers/${id}`, data);
    },

    getOrders(id: string) {
      return http.get<Order[]>(`/api/customers/${id}/orders`);
    },
  };
}
