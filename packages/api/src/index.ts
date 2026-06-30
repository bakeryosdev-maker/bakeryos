import { createHttpClient } from './client/http';
import { createProductsApi } from './endpoints/products';
import { createOrdersApi } from './endpoints/orders';
import { createCustomersApi } from './endpoints/customers';

export { createHttpClient } from './client/http';
export { ApiError, AuthError, NetworkError } from './client/errors';
export type { HttpClient } from './types';

export function createApi(http: ReturnType<typeof createHttpClient>) {
  return {
    http,
    products: createProductsApi(http),
    orders: createOrdersApi(http),
    customers: createCustomersApi(http),
  };
}
