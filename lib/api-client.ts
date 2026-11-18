/**
 * Centralized API Client for Revox Telecom
 * Strictly interacts with the backend over HTTP REST APIs.
 * Credentials (HttpOnly cookies) are included on all requests.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "OPERATOR" | "USER";
  status: "ACTIVE" | "SUSPENDED" | "INACTIVE";
  avatar?: string | null;
  phone?: string | null;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "OPERATOR" | "USER";
  status: "ACTIVE" | "SUSPENDED" | "INACTIVE";
  avatar?: string | null;
  phone?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface ListUsersResponse {
  items: AdminUserRecord[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  details?: unknown;
}

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const response = await fetch(url, {
    ...options,
    credentials: "include", // Required for sending & receiving secure HttpOnly cookies
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  const rawText = await response.text();
  let json: any = null;
  try {
    json = rawText ? JSON.parse(rawText) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    const errorMessage =
      json?.message ||
      json?.error ||
      `Request failed with status ${response.status}`;
    throw new ApiClientError(errorMessage, response.status, json?.details);
  }

  return json as ApiResponse<T>;
}

// Authentication APIs
export const authApi = {
  /**
   * POST /api/v1/auth/login
   * Authenticates user, issues secure HttpOnly access & refresh cookies
   */
  async login(credentials: {
    email: string;
    password: string;
    remember?: boolean;
  }): Promise<ApiResponse<{ user: AuthUser }>> {
    return apiClient<{ user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  /**
   * POST /api/v1/auth/logout
   * Revokes session on backend and clears HttpOnly auth cookies
   */
  async logout(): Promise<ApiResponse<{ loggedOut: boolean }>> {
    return apiClient<{ loggedOut: boolean }>("/auth/logout", {
      method: "POST",
    });
  },

  /**
   * GET /api/v1/auth/me
   * Fetches currently authenticated administrator profile using HttpOnly cookie
   */
  async getMe(): Promise<
    ApiResponse<{ user: AuthUser; lastLoginAt?: string; createdAt?: string }>
  > {
    return apiClient<{
      user: AuthUser;
      lastLoginAt?: string;
      createdAt?: string;
    }>("/auth/me", {
      method: "GET",
    });
  },

  /**
   * POST /api/v1/auth/refresh
   * Explicitly refreshes the access token using the HttpOnly refresh cookie
   */
  async refresh(): Promise<ApiResponse<{ user: AuthUser }>> {
    return apiClient<{ user: AuthUser }>("/auth/refresh", {
      method: "POST",
    });
  },

  /**
   * POST /api/v1/auth/change-password
   * Updates password, revokes previous sessions, sets new cookies
   */
  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse<{ user: AuthUser }>> {
    return apiClient<{ user: AuthUser }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Admin Users APIs
export const usersApi = {
  /**
   * GET /api/v1/users
   * Lists administrative users from the database
   */
  async list(query: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}): Promise<ApiResponse<ListUsersResponse>> {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.limit) params.set("limit", String(query.limit));
    if (query.search) params.set("search", query.search);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return apiClient<ListUsersResponse>(`/users${qs}`, {
      method: "GET",
    });
  },

  /**
   * GET /api/v1/users/:id
   */
  async getById(id: string): Promise<ApiResponse<AdminUserRecord>> {
    return apiClient<AdminUserRecord>(`/users/${id}`, {
      method: "GET",
    });
  },

  /**
   * POST /api/v1/users
   * Creates a new administrative user in the database
   */
  async create(data: {
    name: string;
    email: string;
    password?: string;
    role?: string;
  }): Promise<ApiResponse<AdminUserRecord>> {
    return apiClient<AdminUserRecord>("/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * PATCH /api/v1/users/:id
   * Updates an administrative user profile or role
   */
  async update(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      role: string;
      password?: string;
    }>,
  ): Promise<ApiResponse<AdminUserRecord>> {
    return apiClient<AdminUserRecord>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  /**
   * DELETE /api/v1/users/:id
   * Deletes an administrative user
   */
  async remove(id: string): Promise<void> {
    await apiClient(`/users/${id}`, {
      method: "DELETE",
    });
  },
};

// ==========================================
// SUPPLIER TYPES & CLIENT APIS
// ==========================================

export interface SupplierRecord {
  id: string;
  code: string;
  name: string;
  companyName?: string | null;
  country: string;
  supportedDestinations?: string[];
  protocol: "HTTP" | "SMPP";
  apiBaseUrl?: string | null;
  authType: "API_KEY" | "BEARER" | "BASIC" | "SMPP_CREDENTIALS" | "QUERY_PARAM" | "CUSTOM";
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "MAINTENANCE";
  connectionStatus: "CONNECTED" | "DEGRADED" | "DISCONNECTED" | "TESTING";
  defaultCurrency: string;
  currency?: string;
  costPerSms?: number;
  tpsLimit: number;
  timeoutMs: number;
  retryCount: number;
  dlrSupported: boolean;
  balanceMonitoring: boolean;
  currentTps: number;
  latencyMs: number;
  dailyTraffic: number;
  deliverySuccessRate: number;
  defaultSenderId?: string | null;
  notes?: string | null;
  metadata?: any;
  balance: number;
  giftBalance?: number;
  username?: string | null;
  apiKey?: string | null;
  hasPassword?: boolean;
  hasApiKey?: boolean;
  endpoint?: string | null;
  dlrCallbackUrl?: string | null;
  connections?: any[];
  endpoints?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface SupplierStats {
  totalSuppliers: number;
  activeSuppliers: number;
  totalBalance: number;
  totalDailyTraffic: number;
}

export interface ListSuppliersResponse {
  items: SupplierRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: SupplierStats;
}

export interface CreateSupplierPayload {
  code?: string;
  name: string;
  companyName?: string;
  country: string;
  protocol: "HTTP" | "SMPP";
  apiBaseUrl?: string;
  endpoint?: string;
  authType: "API_KEY" | "BEARER" | "BASIC" | "SMPP_CREDENTIALS" | "QUERY_PARAM" | "CUSTOM";
  username?: string;
  password?: string;
  apiKey?: string;
  defaultSenderId?: string;
  costPerSms?: number;
  currency?: string;
  balance?: number;
  tpsLimit?: number;
  timeoutMs?: number;
  retryCount?: number;
  dlrSupported?: boolean;
  dlrCallbackUrl?: string;
  balanceMonitoring?: boolean;
  status?: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "MAINTENANCE";
  notes?: string;
  metadata?: any;
}

export interface ConnectionTestResult {
  supplierId: string;
  supplierName: string;
  success: boolean;
  statusCode: number;
  latencyMs: number;
  status: "CONNECTED" | "DEGRADED" | "DISCONNECTED";
  message: string;
  details?: any;
}

export interface SupplierBalanceResult {
  supplierId: string;
  supplierName: string;
  balance: number;
  giftBalance?: number;
  currency: string;
  isLiveSynced: boolean;
  error?: string | null;
}

export const suppliersApi = {
  /**
   * GET /api/v1/suppliers
   */
  async list(options: {
    page?: number;
    limit?: number;
    search?: string;
    protocol?: string;
    status?: string;
    country?: string;
  } = {}): Promise<ApiResponse<ListSuppliersResponse>> {
    const params = new URLSearchParams();
    if (options.page) params.set("page", String(options.page));
    if (options.limit) params.set("limit", String(options.limit));
    if (options.search) params.set("search", options.search);
    if (options.protocol && options.protocol !== "ALL") params.set("protocol", options.protocol);
    if (options.status && options.status !== "ALL") params.set("status", options.status);
    if (options.country) params.set("country", options.country);

    const qs = params.toString() ? `?${params.toString()}` : "";
    return apiClient<ListSuppliersResponse>(`/suppliers${qs}`, {
      method: "GET",
    });
  },

  /**
   * GET /api/v1/suppliers/:id
   */
  async getById(id: string): Promise<ApiResponse<SupplierRecord>> {
    return apiClient<SupplierRecord>(`/suppliers/${id}`, {
      method: "GET",
    });
  },

  /**
   * POST /api/v1/suppliers
   */
  async create(data: CreateSupplierPayload): Promise<ApiResponse<SupplierRecord>> {
    return apiClient<SupplierRecord>("/suppliers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * PUT /api/v1/suppliers/:id
   */
  async update(id: string, data: Partial<CreateSupplierPayload>): Promise<ApiResponse<SupplierRecord>> {
    return apiClient<SupplierRecord>(`/suppliers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  /**
   * PATCH /api/v1/suppliers/:id/status
   */
  async toggleStatus(id: string, status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "MAINTENANCE"): Promise<ApiResponse<SupplierRecord>> {
    return apiClient<SupplierRecord>(`/suppliers/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  /**
   * DELETE /api/v1/suppliers/:id
   */
  async remove(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    return apiClient<{ deleted: boolean }>(`/suppliers/${id}`, {
      method: "DELETE",
    });
  },

  /**
   * POST /api/v1/suppliers/:id/test-connection
   */
  async testConnection(id: string): Promise<ApiResponse<ConnectionTestResult>> {
    return apiClient<ConnectionTestResult>(`/suppliers/${id}/test-connection`, {
      method: "POST",
    });
  },

  /**
   * GET /api/v1/suppliers/:id/balance
   */
  async getBalance(id: string): Promise<ApiResponse<SupplierBalanceResult>> {
    return apiClient<SupplierBalanceResult>(`/suppliers/${id}/balance`, {
      method: "GET",
    });
  },

  /**
   * GET /api/v1/suppliers/:id/logs
   */
  async getLogs(id: string, limit = 20): Promise<ApiResponse<{ supplierId: string; requestLogs: any[]; healthLogs: any[] }>> {
    return apiClient(`/suppliers/${id}/logs?limit=${limit}`, {
      method: "GET",
    });
  },
};
