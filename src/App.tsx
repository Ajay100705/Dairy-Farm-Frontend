import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore, useThemeStore } from '@/store';
import { seedAllData } from '@/data/seedData';
import { MainLayout } from '@/components/layout/MainLayout';
import { LoginForm } from '@/components/auth/LoginForm';
import {
  Dashboard,
  Animals,
  MilkProduction,
  DairyProducts,
  WasteManagement,
  Orders,
  Reports,
  Expenses,
  Settings,
} from '@/pages';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// Public Route Component
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

function App() {
  const { isAuthenticated } = useAuthStore();
  const { theme } = useThemeStore();

  // Apply theme
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  // Seed sample data on first load
  useEffect(() => {
    const hasSeeded = localStorage.getItem('has-seeded-data');
    if (!hasSeeded && isAuthenticated) {
      // Import stores dynamically to seed data
      import('@/store').then((storeModule) => {
        const { useAnimalsStore, useProductsStore, useWasteStore, useOrdersStore, useExpensesStore } = storeModule;
        
        seedAllData(
          useAnimalsStore.getState().addAnimal,
          useProductsStore.getState().addProduct,
          useWasteStore.getState().addRecord,
          useOrdersStore.getState().addCustomer,
          useOrdersStore.getState().addOrder,
          useExpensesStore.getState().addExpense
        );
        
        localStorage.setItem('has-seeded-data', 'true');
      });
    }
  }, [isAuthenticated]);

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginForm />
              </PublicRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="animals" element={<Animals />} />
            <Route path="milk" element={<MilkProduction />} />
            <Route path="products" element={<DairyProducts />} />
            <Route path="waste" element={<WasteManagement />} />
            <Route path="orders" element={<Orders />} />
            <Route path="reports" element={<Reports />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  );
}

export default App;
