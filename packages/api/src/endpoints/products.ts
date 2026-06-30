import type { HttpClient } from '../types';
import type { Product } from '@bakeryos/types';

export function createProductsApi(http: HttpClient) {
  return {
    list(params?: { category?: string; search?: string }) {
      const searchParams = new URLSearchParams();
      if (params?.category) searchParams.set('category', params.category);
      if (params?.search) searchParams.set('search', params.search);
      const qs = searchParams.toString();
      return http.get<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
    },

    getById(id: string) {
      return http.get<Product>(`/api/products/${id}`);
    },

    create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
      return http.post<Product>('/api/products', data);
    },

    update(id: string, data: Partial<Product>) {
      return http.put<Product>(`/api/products/${id}`, data);
    },

    delete(id: string) {
      return http.delete<void>(`/api/products/${id}`);
    },
  };
}
