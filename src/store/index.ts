import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Animal,
  MilkRecord,
  DairyProduct,
  ProductBatch,
  WasteRecord,
  Order,
  Customer,
  Expense,
  User,
  DashboardStats,
  Notification,
  Theme,
  AnimalType,
  AnimalStatus,
  HealthStatus,
  OrderStatus,
  PaymentStatus,
  ExpenseCategory,
} from '@/types';

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: async (email: string, password: string) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        if (email === 'admin@dairyfarm.com' && password === 'admin123') {
          set({
            user: {
              id: '1',
              name: 'Farm Owner',
              email: 'admin@dairyfarm.com',
              role: 'Owner',
              isActive: true,
              lastLogin: new Date().toISOString(),
              createdAt: new Date().toISOString(),
            },
            isAuthenticated: true,
          });
          return true;
        }
        return false;
      },
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
      setUser: (user) => set({ user, isAuthenticated: !!user }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

// Theme Store
interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),
    }),
    {
      name: 'theme-storage',
    }
  )
);

// Animals Store
interface AnimalsState {
  animals: Animal[];
  addAnimal: (animal: Omit<Animal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAnimal: (id: string, updates: Partial<Animal>) => void;
  deleteAnimal: (id: string) => void;
  getAnimalById: (id: string) => Animal | undefined;
  getAnimalsByType: (type: AnimalType) => Animal[];
  getAnimalsByStatus: (status: AnimalStatus) => Animal[];
  getAnimalsByHealth: (health: HealthStatus) => Animal[];
}

export const useAnimalsStore = create<AnimalsState>()(
  persist(
    (set, get) => ({
      animals: [],
      addAnimal: (animal) => {
        const newAnimal: Animal = {
          ...animal,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ animals: [...state.animals, newAnimal] }));
      },
      updateAnimal: (id, updates) => {
        set((state) => ({
          animals: state.animals.map((a) =>
            a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
          ),
        }));
      },
      deleteAnimal: (id) => {
        set((state) => ({
          animals: state.animals.filter((a) => a.id !== id),
        }));
      },
      getAnimalById: (id) => get().animals.find((a) => a.id === id),
      getAnimalsByType: (type) => get().animals.filter((a) => a.type === type),
      getAnimalsByStatus: (status) => get().animals.filter((a) => a.status === status),
      getAnimalsByHealth: (health) => get().animals.filter((a) => a.healthStatus === health),
    }),
    {
      name: 'animals-storage',
    }
  )
);

// Milk Production Store
interface MilkState {
  records: MilkRecord[];
  addRecord: (record: Omit<MilkRecord, 'id' | 'createdAt'>) => void;
  updateRecord: (id: string, updates: Partial<MilkRecord>) => void;
  deleteRecord: (id: string) => void;
  getRecordsByDate: (date: string) => MilkRecord[];
  getRecordsByAnimal: (animalId: string) => MilkRecord[];
  getRecordsByDateRange: (startDate: string, endDate: string) => MilkRecord[];
  getDailyTotal: (date: string) => number;
}

export const useMilkStore = create<MilkState>()(
  persist(
    (set, get) => ({
      records: [],
      addRecord: (record) => {
        const newRecord: MilkRecord = {
          ...record,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ records: [...state.records, newRecord] }));
      },
      updateRecord: (id, updates) => {
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        }));
      },
      deleteRecord: (id) => {
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        }));
      },
      getRecordsByDate: (date) => get().records.filter((r) => r.date === date),
      getRecordsByAnimal: (animalId) => get().records.filter((r) => r.animalId === animalId),
      getRecordsByDateRange: (startDate, endDate) =>
        get().records.filter((r) => r.date >= startDate && r.date <= endDate),
      getDailyTotal: (date) =>
        get()
          .records.filter((r) => r.date === date)
          .reduce((sum, r) => sum + r.total, 0),
    }),
    {
      name: 'milk-storage',
    }
  )
);

// Products Store
interface ProductsState {
  products: DairyProduct[];
  batches: ProductBatch[];
  addProduct: (product: Omit<DairyProduct, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, updates: Partial<DairyProduct>) => void;
  deleteProduct: (id: string) => void;
  addBatch: (batch: Omit<ProductBatch, 'id' | 'createdAt'>) => void;
  updateStock: (productId: string, quantity: number) => void;
  getLowStockProducts: () => DairyProduct[];
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      products: [],
      batches: [],
      addProduct: (product) => {
        const newProduct: DairyProduct = {
          ...product,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ products: [...state.products, newProduct] }));
      },
      updateProduct: (id, updates) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },
      deleteProduct: (id) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }));
      },
      addBatch: (batch) => {
        const newBatch: ProductBatch = {
          ...batch,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ batches: [...state.batches, newBatch] }));
        // Update product stock
        get().updateStock(batch.productId, batch.quantity);
      },
      updateStock: (productId, quantity) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId
              ? { ...p, stock: p.stock + quantity, updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },
      getLowStockProducts: () =>
        get().products.filter((p) => p.stock <= p.minStockLevel),
    }),
    {
      name: 'products-storage',
    }
  )
);

// Waste Management Store
interface WasteState {
  records: WasteRecord[];
  addRecord: (record: Omit<WasteRecord, 'id' | 'createdAt'>) => void;
  updateRecord: (id: string, updates: Partial<WasteRecord>) => void;
  deleteRecord: (id: string) => void;
  getRecordsByDateRange: (startDate: string, endDate: string) => WasteRecord[];
  getTotalWaste: (startDate: string, endDate: string) => number;
  getTotalRevenue: (startDate: string, endDate: string) => number;
}

export const useWasteStore = create<WasteState>()(
  persist(
    (set, get) => ({
      records: [],
      addRecord: (record) => {
        const newRecord: WasteRecord = {
          ...record,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ records: [...state.records, newRecord] }));
      },
      updateRecord: (id, updates) => {
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        }));
      },
      deleteRecord: (id) => {
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        }));
      },
      getRecordsByDateRange: (startDate, endDate) =>
        get().records.filter((r) => r.date >= startDate && r.date <= endDate),
      getTotalWaste: (startDate, endDate) =>
        get()
          .records.filter((r) => r.date >= startDate && r.date <= endDate)
          .reduce((sum, r) => sum + r.quantity, 0),
      getTotalRevenue: (startDate, endDate) =>
        get()
          .records.filter((r) => r.date >= startDate && r.date <= endDate)
          .reduce((sum, r) => sum + (r.revenue || 0), 0),
    }),
    {
      name: 'waste-storage',
    }
  )
);

// Orders Store
interface OrdersState {
  orders: Order[];
  customers: Customer[];
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updatePaymentStatus: (id: string, status: PaymentStatus) => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  getOrdersByStatus: (status: OrderStatus) => Order[];
  getPendingOrders: () => Order[];
  getTodayOrders: () => Order[];
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      customers: [],
      addOrder: (order) => {
        const newOrder: Order = {
          ...order,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ orders: [...state.orders, newOrder] }));
      },
      updateOrder: (id, updates) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
          ),
        }));
      },
      deleteOrder: (id) => {
        set((state) => ({
          orders: state.orders.filter((o) => o.id !== id),
        }));
      },
      updateOrderStatus: (id, status) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id
              ? { ...o, status, updatedAt: new Date().toISOString() }
              : o
          ),
        }));
      },
      updatePaymentStatus: (id, status) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id
              ? { ...o, paymentStatus: status, updatedAt: new Date().toISOString() }
              : o
          ),
        }));
      },
      addCustomer: (customer) => {
        const newCustomer: Customer = {
          ...customer,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ customers: [...state.customers, newCustomer] }));
      },
      getOrdersByStatus: (status) => get().orders.filter((o) => o.status === status),
      getPendingOrders: () => get().orders.filter((o) => o.status === 'Pending'),
      getTodayOrders: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().orders.filter((o) => o.orderDate === today);
      },
    }),
    {
      name: 'orders-storage',
    }
  )
);

// Expenses Store
interface ExpensesState {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  getExpensesByDateRange: (startDate: string, endDate: string) => Expense[];
  getExpensesByCategory: (category: ExpenseCategory) => Expense[];
  getTotalExpenses: (startDate: string, endDate: string) => number;
  getExpensesByCategoryBreakdown: (startDate: string, endDate: string) => Record<ExpenseCategory, number>;
}

export const useExpensesStore = create<ExpensesState>()(
  persist(
    (set, get) => ({
      expenses: [],
      addExpense: (expense) => {
        const newExpense: Expense = {
          ...expense,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ expenses: [...state.expenses, newExpense] }));
      },
      updateExpense: (id, updates) => {
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, ...updates } : e
          ),
        }));
      },
      deleteExpense: (id) => {
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        }));
      },
      getExpensesByDateRange: (startDate, endDate) =>
        get().expenses.filter((e) => e.date >= startDate && e.date <= endDate),
      getExpensesByCategory: (category) =>
        get().expenses.filter((e) => e.category === category),
      getTotalExpenses: (startDate, endDate) =>
        get()
          .expenses.filter((e) => e.date >= startDate && e.date <= endDate)
          .reduce((sum, e) => sum + e.amount, 0),
      getExpensesByCategoryBreakdown: (startDate, endDate) => {
        const filtered = get().expenses.filter(
          (e) => e.date >= startDate && e.date <= endDate
        );
        return filtered.reduce((acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + e.amount;
          return acc;
        }, {} as Record<ExpenseCategory, number>);
      },
    }),
    {
      name: 'expenses-storage',
    }
  )
);

// Notifications Store
interface NotificationsState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  getUnreadCount: () => number;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: [],
      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          notifications: [newNotification, ...state.notifications],
        }));
      },
      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },
      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },
      deleteNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },
      getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    {
      name: 'notifications-storage',
    }
  )
);

// Dashboard Store
interface DashboardState {
  stats: DashboardStats;
  dateRange: { start: string; end: string };
  setDateRange: (start: string, end: string) => void;
  refreshStats: () => void;
}

const today = new Date().toISOString().split('T')[0];
const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  .toISOString()
  .split('T')[0];

export const useDashboardStore = create<DashboardState>()((set) => ({
  stats: {
    totalAnimals: 0,
    totalCows: 0,
    totalBuffaloes: 0,
    activeAnimals: 0,
    pregnantAnimals: 0,
    sickAnimals: 0,
    todayMilkProduction: 0,
    weeklyMilkProduction: 0,
    monthlyMilkProduction: 0,
    todayRevenue: 0,
    monthlyRevenue: 0,
    todayExpenses: 0,
    monthlyExpenses: 0,
    netProfit: 0,
    lowStockProducts: 0,
    pendingOrders: 0,
  },
  dateRange: { start: thirtyDaysAgo, end: today },
  setDateRange: (start, end) => set({ dateRange: { start, end } }),
  refreshStats: () => {
    // This will be computed from other stores
    const animalsStore = useAnimalsStore.getState();
    const milkStore = useMilkStore.getState();
    const ordersStore = useOrdersStore.getState();
    const expensesStore = useExpensesStore.getState();
    const productsStore = useProductsStore.getState();

    const animals = animalsStore.animals;
    const today = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const todayOrders = ordersStore.getTodayOrders();
    const pendingOrders = ordersStore.getPendingOrders();
    const lowStockProducts = productsStore.getLowStockProducts();

    set({
      stats: {
        totalAnimals: animals.length,
        totalCows: animals.filter((a) => a.type === 'Cow').length,
        totalBuffaloes: animals.filter((a) => a.type === 'Buffalo').length,
        activeAnimals: animals.filter((a) => a.status === 'Active').length,
        pregnantAnimals: animals.filter((a) => a.status === 'Pregnant').length,
        sickAnimals: animals.filter((a) => a.healthStatus === 'Poor' || a.healthStatus === 'Critical').length,
        todayMilkProduction: milkStore.getDailyTotal(today),
        weeklyMilkProduction: milkStore
          .getRecordsByDateRange(sevenDaysAgo, today)
          .reduce((sum, r) => sum + r.total, 0),
        monthlyMilkProduction: milkStore
          .getRecordsByDateRange(thirtyDaysAgo, today)
          .reduce((sum, r) => sum + r.total, 0),
        todayRevenue: todayOrders.reduce((sum, o) => sum + o.total, 0),
        monthlyRevenue: ordersStore.orders
          .filter((o) => o.orderDate >= thirtyDaysAgo)
          .reduce((sum, o) => sum + o.total, 0),
        todayExpenses: expensesStore
          .getExpensesByDateRange(today, today)
          .reduce((sum, e) => sum + e.amount, 0),
        monthlyExpenses: expensesStore.getTotalExpenses(thirtyDaysAgo, today),
        netProfit: 0, // Will be calculated
        lowStockProducts: lowStockProducts.length,
        pendingOrders: pendingOrders.length,
      },
    });
  },
}));

// UI Store
interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  currentPage: 'dashboard',
  setCurrentPage: (page) => set({ currentPage: page }),
}));
