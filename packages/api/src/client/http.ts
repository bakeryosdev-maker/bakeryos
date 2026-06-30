import { AuthError, ApiError, NetworkError } from './errors';

type RequestInterceptor = (config: RequestInit & { url: string }) => RequestInit & { url: string };
type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

type HttpClientConfig = {
  baseUrl: string;
  headers?: Record<string, string>;
  getAccessToken?: () => Promise<string | null>;
};

export function createHttpClient(config: HttpClientConfig) {
  const requestInterceptors: RequestInterceptor[] = [];
  const responseInterceptors: ResponseInterceptor[] = [];

  function addRequestInterceptor(interceptor: RequestInterceptor) {
    requestInterceptors.push(interceptor);
  }

  function addResponseInterceptor(interceptor: ResponseInterceptor) {
    responseInterceptors.push(interceptor);
  }

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    options?: RequestInit,
  ): Promise<T> {
    const token = config.getAccessToken ? await config.getAccessToken() : null;

    let requestConfig: RequestInit & { url: string } = {
      url: `${config.baseUrl}${path}`,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options?.headers,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      ...options,
    };

    for (const interceptor of requestInterceptors) {
      requestConfig = interceptor(requestConfig);
    }

    let response: Response;

    try {
      response = await fetch(requestConfig.url, requestConfig);
    } catch (err) {
      throw new NetworkError(
        err instanceof Error ? err.message : 'Network request failed',
      );
    }

    for (const interceptor of responseInterceptors) {
      response = await interceptor(response);
    }

    if (!response.ok) {
      if (response.status === 401) {
        throw new AuthError();
      }

      let errorData: Record<string, unknown> | null = null;
      try {
        errorData = await response.json();
      } catch {
        // ignore parse errors
      }

      throw new ApiError(
        response.status,
        (errorData?.message as string) ?? response.statusText,
        errorData ?? undefined,
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  return {
    get<T>(path: string, options?: RequestInit) {
      return request<T>('GET', path, undefined, options);
    },
    post<T>(path: string, body?: unknown, options?: RequestInit) {
      return request<T>('POST', path, body, options);
    },
    put<T>(path: string, body?: unknown, options?: RequestInit) {
      return request<T>('PUT', path, body, options);
    },
    patch<T>(path: string, body?: unknown, options?: RequestInit) {
      return request<T>('PATCH', path, body, options);
    },
    delete<T>(path: string, options?: RequestInit) {
      return request<T>('DELETE', path, undefined, options);
    },
    addRequestInterceptor,
    addResponseInterceptor,
  };
}
