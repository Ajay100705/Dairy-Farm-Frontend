// Animal Types
export type AnimalType = 'Cow' | 'Buffalo';
export type AnimalStatus = 'Active' | 'Pregnant' | 'Sick' | 'Sold' | 'Deceased';
export type HealthStatus = 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';

export interface Animal {
  id: string;
  tagId: string;
  type: AnimalType;
  breed: string;
  age: number; // in months
  weight: number; // in kg
  healthStatus: HealthStatus;
  status: AnimalStatus;
  milkCapacity: number; // liters per day
  purchaseDate: string;
  purchasePrice: number;
  notes?: string;
  lastVaccination?: string;
  nextVaccination?: string;
  pregnancyStartDate?: string;
  expectedDeliveryDate?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

// Milk Production Types
export interface MilkRecord {
  id: string;
  animalId: string;
  animalTagId: string;
  date: string;
  morning: number;
  evening: number;
  total: number;
  fatContent?: number;
  snfContent?: number;
  notes?: string;
  recordedBy: string;
  createdAt: string;
}

export interface DailyMilkSummary {
  date: string;
  totalMorning: number;
  totalEvening: number;
  totalProduction: number;
  animalCount: number;
  avgPerAnimal: number;
}

// Dairy Product Types
export type ProductType = 'Milk' | 'Ghee' | 'Curd' | 'Paneer' | 'Butter' | 'Cheese';

export interface DairyProduct {
  id: string;
  name: ProductType;
  stock: number; // in kg or liters
  unit: string;
  productionCost: number; // per unit
  sellingPrice: number; // per unit
  rawMilkRequired: number; // liters per unit
  minStockLevel: number;
  expiryDays: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductBatch {
  id: string;
  productId: string;
  productName: string;
  batchNumber: string;
  quantity: number;
  productionDate: string;
  expiryDate: string;
  rawMilkUsed: number;
  productionCost: number;
  notes?: string;
  createdAt: string;
}

// Waste Management Types
export interface WasteRecord {
  id: string;
  date: string;
  quantity: number; // in kg
  usage: 'Biogas' | 'Fertilizer' | 'Sold' | 'Other';
  revenue?: number;
  notes?: string;
  recordedBy: string;
  createdAt: string;
}

// Sales & Orders Types
export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Partial' | 'Paid';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  orderDate: string;
  deliveryDate?: string;
  deliveryAddress: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Expense Types
export type ExpenseCategory = 'Feed' | 'Medical' | 'Labor' | 'Maintenance' | 'Utilities' | 'Transportation' | 'Other';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  vendor?: string;
  receiptNumber?: string;
  paidBy: string;
  createdAt: string;
}

// User & Auth Types
export type UserRole = 'Owner' | 'Manager' | 'Staff';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalAnimals: number;
  totalCows: number;
  totalBuffaloes: number;
  activeAnimals: number;
  pregnantAnimals: number;
  sickAnimals: number;
  todayMilkProduction: number;
  weeklyMilkProduction: number;
  monthlyMilkProduction: number;
  todayRevenue: number;
  monthlyRevenue: number;
  todayExpenses: number;
  monthlyExpenses: number;
  netProfit: number;
  lowStockProducts: number;
  pendingOrders: number;
}

// Report Types
export interface ProductionReport {
  period: string;
  totalProduction: number;
  avgProduction: number;
  peakDay: string;
  peakProduction: number;
  byBreed: Record<string, number>;
}

export interface FinancialReport {
  period: string;
  revenue: number;
  expenses: number;
  profit: number;
  expenseBreakdown: Record<ExpenseCategory, number>;
  revenueBreakdown: Record<string, number>;
}

// Notification Types
export type NotificationType = 'info' | 'warning' | 'success' | 'error';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// Theme
export type Theme = 'light' | 'dark' | 'system';
