// ============================================
// USER TYPES
// ============================================
export type UserRole = 'owner' | 'manager' | 'waiter' | 'cashier' | 'kitchen' | 'bar';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  name: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive?: boolean;
}

export interface Employee {
  id: number;
  userId: number;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  hireDate?: string;
  salary?: number;
  isActive: boolean;
  createdAt?: string;
}

// ============================================
// TABLE TYPES
// ============================================
export type TableStatus = 'available' | 'occupied' | 'cleaning' | 'reserved';

export interface Table {
  id: number;
  tableNumber: number;
  capacity: number;
  status: TableStatus;
  location?: string;
  createdAt?: string;
}

// ============================================
// CATEGORY TYPES
// ============================================
export type Station = 'kitchen' | 'bar';

export interface Category {
  id: number;
  name: string;
  description?: string;
  station: Station;
  sortOrder: number;
  isActive: boolean;
}

// ============================================
// PRODUCT TYPES
// ============================================
export interface Product {
  id: number;
  categoryId: number;
  categoryName?: string;
  station?: Station;  // <-- changed from categoryStation
  name: string;
  description?: string;
  price: number;
  cost?: number;
  imageUrl?: string;
  prepTimeMinutes?: number;
  isAvailable: boolean;
  stockQuantity: number;
  lowStockThreshold?: number;
}

// ============================================
// ORDER TYPES
// ============================================
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
export type OrderItemStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type PaymentMethod = 'cash' | 'card' | 'mobile';

export interface OrderItem {
  id: number;
  orderId: number;
  orderNumber?: string;
  tableNumber?: number;
  productId: number;
  productName: string;
  productDescription?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  station: Station;
  status: OrderItemStatus;
  specialInstructions?: string;
  prepTimeMinutes?: number;
  createdAt?: string;
}

export interface Order {
  id: number;
  tableId: number;
  tableNumber?: number;
  capacity?: number;
  waiterId: number;
  waiterEmail?: string;
  waiterName?: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  taxAmount?: number;
  tipAmount?: number;
  discountAmount?: number;
  finalAmount?: number;
  paymentMethod?: PaymentMethod | string;
  paymentStatus: PaymentStatus;
  notes?: string;
  items?: OrderItem[];
  createdAt?: string;
  updatedAt?: string;
}

// ============================================
// CART TYPES
// ============================================
export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
  station: Station;
}

// ============================================
// REPORT TYPES
// ============================================
export interface DashboardStats {
  todaySales: number;
  todayOrders: number;
  activeOrders: number;
  pendingKitchen: number;
  pendingBar: number;
  lowStockItems: number;
}

export interface SalesReport {
  date: string;
  orderCount: number;
  totalAmount: number;
  tipAmount: number;
  finalAmount: number;
}

// ============================================
// API RESPONSE TYPES
// ============================================
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
