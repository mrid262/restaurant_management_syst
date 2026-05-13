import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type { 
  User, Employee, Table, Category, Product, Order, OrderItem,
  DashboardStats, SalesReport, LoginResponse 
} from '@/types';

// API base URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH API
// ============================================
export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (data: {
    email: string;
    password: string;
    role: string;
    firstName: string;
    lastName: string;
    phone?: string;
    salary?: number;
  }): Promise<{ message: string; userId: number }> => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};

// ============================================
// EMPLOYEE API
// ============================================
export const employeeApi = {
  getAll: async (): Promise<Employee[]> => {
    const response = await apiClient.get('/employees');
    return response.data;
  },

  update: async (id: number, data: Partial<Employee>): Promise<{ message: string }> => {
    const response = await apiClient.put(`/employees/${id}`, data);
    return response.data;
  },
};

// ============================================
// TABLE API
// ============================================
export const tableApi = {
  getAll: async (): Promise<Table[]> => {
    const response = await apiClient.get('/tables');
    return response.data;
  },

  updateStatus: async (id: number, status: string): Promise<{ message: string }> => {
    const response = await apiClient.put(`/tables/${id}/status`, { status });
    return response.data;
  },

  create: async (data: { tableNumber: number; capacity: number; location?: string }): Promise<Table> => {
    const response = await apiClient.post('/tables', data);
    return response.data;
  },
};






// ============================================
// CATEGORY API
// ============================================
export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories');
    return response.data;
  },

  create: async (data: { name: string; description?: string; station: string; sortOrder?: number }): Promise<Category> => {
    const response = await apiClient.post('/categories', data);
    return response.data;
  },
};

// ============================================
// PRODUCT API
// ============================================
export const productApi = {
  getAll: async (params?: { category?: number; available?: boolean; station?: string }): Promise<Product[]> => {
    const response = await apiClient.get('/products', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },

  create: async (data: Partial<Product>): Promise<Product> => {
    const response = await apiClient.post('/products', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Product>): Promise<Product> => {
    const response = await apiClient.put(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
  },
};

// ============================================
// ORDER API
// ============================================
export const orderApi = {
  getAll: async (params?: { status?: string; tableId?: number; date?: string }): Promise<Order[]> => {
    const response = await apiClient.get('/orders', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Order> => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  create: async (data: {
    tableId: number;
    items: { productId: number; quantity: number; specialInstructions?: string }[];
    notes?: string;
  }): Promise<Order> => {
    const response = await apiClient.post('/orders', data);
    return response.data;
  },

  updateStatus: async (id: number, status: string): Promise<Order> => {
    const response = await apiClient.put(`/orders/${id}/status`, { status });
    return response.data;
  },

  processPayment: async (id: number, data: {
    paymentMethod: string;
    tipAmount?: number;
    discountAmount?: number;
  }): Promise<Order> => {
    const response = await apiClient.post(`/orders/${id}/payment`, data);
    return response.data;
  },
};

// ============================================
// ORDER ITEMS API (Kitchen/Bar)
// ============================================
export const orderItemApi = {
  getByStation: async (station: string, status?: string): Promise<OrderItem[]> => {
    const response = await apiClient.get(`/order-items/station/${station}`, { params: { status } });
    return response.data;
  },

  updateStatus: async (id: number, status: string): Promise<OrderItem> => {
    const response = await apiClient.put(`/order-items/${id}/status`, { status });
    return response.data;
  },
};

// ============================================
// REPORTS API
// ============================================
export const reportApi = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get('/reports/dashboard');
    return response.data;
  },

  getSalesReport: async (params?: { startDate?: string; endDate?: string }): Promise<SalesReport[]> => {
    const response = await apiClient.get('/reports/sales', { params });
    return response.data;
  },

  getInventoryReport: async (): Promise<Product[]> => {
    const response = await apiClient.get('/reports/inventory');
    return response.data;
  },
};

export default apiClient;
