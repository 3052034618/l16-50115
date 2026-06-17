interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(path.startsWith('/api') ? path : `/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const json = (await res.json()) as ApiResponse<T>;
  if (!json.success) {
    throw new Error(json.error || 'Request failed');
  }
  return json.data as T;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export const api = {
  products: {
    list: (supplierId?: string, category?: string) =>
      apiClient.get<any[]>(
        `/products${supplierId || category ? '?' : ''}${supplierId ? `supplierId=${supplierId}` : ''}${supplierId && category ? '&' : ''}${category ? `category=${encodeURIComponent(category)}` : ''}`,
      ),
    get: (id: string) => apiClient.get<any>(`/products/${id}`),
  },
  groupBuys: {
    list: (leaderId?: string, status?: string) =>
      apiClient.get<any[]>(
        `/group-buys${leaderId || status ? '?' : ''}${leaderId ? `leaderId=${leaderId}` : ''}${leaderId && status ? '&' : ''}${status ? `status=${status}` : ''}`,
      ),
    get: (id: string) => apiClient.get<any>(`/group-buys/${id}`),
    getOrders: (id: string) => apiClient.get<any[]>(`/group-buys/${id}/orders`),
    getSummary: (id: string) => apiClient.get<any>(`/group-buys/${id}/summary`),
  },
  orders: {
    list: (userId?: string, groupBuyId?: string, status?: string) => {
      const params = new URLSearchParams();
      if (userId) params.set('userId', userId);
      if (groupBuyId) params.set('groupBuyId', groupBuyId);
      if (status) params.set('status', status);
      const qs = params.toString();
      return apiClient.get<any[]>(`/orders${qs ? `?${qs}` : ''}`);
    },
    create: (data: unknown) => apiClient.post<any>('/orders', data),
    verify: (id: string) => apiClient.patch<any>(`/orders/${id}/verify`),
    getByPickupCode: (code: string) => apiClient.get<any>(`/orders/pickup/${code}`),
  },
  refunds: {
    list: () => apiClient.get<any[]>('/refunds'),
    create: (data: unknown) => apiClient.post<any>('/refunds', data),
    get: (id: string) => apiClient.get<any>(`/refunds/${id}`),
    process: (id: string, data: unknown) =>
      apiClient.patch<any>(`/refunds/${id}/process`, data),
  },
  analytics: {
    get: () => apiClient.get<any>('/analytics'),
  },
  finance: {
    getOverview: (leaderId: string) =>
      apiClient.get<any>(`/finance/overview?leaderId=${leaderId}`),
    settle: (ids: string[]) => apiClient.post<any>('/finance/settle', { ids }),
  },
  users: {
    list: (role?: string) =>
      apiClient.get<any[]>(`/users${role ? `?role=${role}` : ''}`),
    get: (id: string) => apiClient.get<any>(`/users/${id}`),
  },
  auth: {
    login: (data: unknown) => apiClient.post<any>('/auth/login', data),
    me: () => apiClient.get<any>('/auth/me'),
  },
};
