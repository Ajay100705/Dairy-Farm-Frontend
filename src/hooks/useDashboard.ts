import { useEffect, useMemo } from 'react';
import {
  useAnimalsStore,
  useMilkStore,
  useProductsStore,
  useOrdersStore,
  useExpensesStore,
  useWasteStore,
  useDashboardStore,
} from '@/store';
import { getToday, getDaysAgo } from '@/lib/utils';

export const useDashboardStats = () => {
  const animals = useAnimalsStore((state) => state.animals);
  const records = useMilkStore((state) => state.records);
  const orders = useOrdersStore((state) => state.orders);
  const expenses = useExpensesStore((state) => state.expenses);
  const products = useProductsStore((state) => state.products);
  const refreshStats = useDashboardStore((state) => state.refreshStats);

  const today = getToday();
  const sevenDaysAgo = getDaysAgo(7);
  const thirtyDaysAgo = getDaysAgo(30);

  useEffect(() => {
    refreshStats();
  }, [animals, records, orders, expenses, products, refreshStats]);

  const stats = useMemo(() => {
    const todayOrders = orders.filter((o) => o.orderDate === today);
    const pendingOrders = orders.filter((o) => o.status === 'Pending');
    const lowStockProducts = products.filter((p) => p.stock <= p.minStockLevel);

    const todayMilkProduction = records
      .filter((r) => r.date === today)
      .reduce((sum, r) => sum + r.total, 0);

    const weeklyMilkProduction = records
      .filter((r) => r.date >= sevenDaysAgo)
      .reduce((sum, r) => sum + r.total, 0);

    const monthlyMilkProduction = records
      .filter((r) => r.date >= thirtyDaysAgo)
      .reduce((sum, r) => sum + r.total, 0);

    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const monthlyRevenue = orders
      .filter((o) => o.orderDate >= thirtyDaysAgo)
      .reduce((sum, o) => sum + o.total, 0);

    const todayExpenses = expenses
      .filter((e) => e.date === today)
      .reduce((sum, e) => sum + e.amount, 0);

    const monthlyExpenses = expenses
      .filter((e) => e.date >= thirtyDaysAgo)
      .reduce((sum, e) => sum + e.amount, 0);

    return {
      totalAnimals: animals.length,
      totalCows: animals.filter((a) => a.type === 'Cow').length,
      totalBuffaloes: animals.filter((a) => a.type === 'Buffalo').length,
      activeAnimals: animals.filter((a) => a.status === 'Active').length,
      pregnantAnimals: animals.filter((a) => a.status === 'Pregnant').length,
      sickAnimals: animals.filter(
        (a) => a.healthStatus === 'Poor' || a.healthStatus === 'Critical'
      ).length,
      todayMilkProduction,
      weeklyMilkProduction,
      monthlyMilkProduction,
      todayRevenue,
      monthlyRevenue,
      todayExpenses,
      monthlyExpenses,
      netProfit: monthlyRevenue - monthlyExpenses,
      lowStockProducts: lowStockProducts.length,
      pendingOrders: pendingOrders.length,
    };
  }, [animals, records, orders, expenses, products, today, sevenDaysAgo, thirtyDaysAgo]);

  return stats;
};

export const useMilkTrends = (days: number = 7) => {
  const records = useMilkStore((state) => state.records);
  const startDate = getDaysAgo(days);
  const today = getToday();

  const trends = useMemo(() => {
    const dailyData: Record<string, number> = {};

    // Initialize all dates with 0
    for (let i = 0; i < days; i++) {
      const date = getDaysAgo(i);
      dailyData[date] = 0;
    }

    // Fill in actual data
    records
      .filter((r) => r.date >= startDate && r.date <= today)
      .forEach((r) => {
        dailyData[r.date] = (dailyData[r.date] || 0) + r.total;
      });

    // Convert to array and sort by date
    return Object.entries(dailyData)
      .map(([date, total]) => ({
        date,
        total: Math.round(total * 10) / 10,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [records, startDate, today, days]);

  return trends;
};

export const useBreedComparison = () => {
  const animals = useAnimalsStore((state) => state.animals);
  const records = useMilkStore((state) => state.records);

  const comparison = useMemo(() => {
    const breedData: Record<string, { count: number; totalMilk: number }> = {};

    animals.forEach((animal) => {
      if (!breedData[animal.breed]) {
        breedData[animal.breed] = { count: 0, totalMilk: 0 };
      }
      breedData[animal.breed].count++;
    });

    records.forEach((record) => {
      const animal = animals.find((a) => a.id === record.animalId);
      if (animal) {
        breedData[animal.breed].totalMilk += record.total;
      }
    });

    return Object.entries(breedData).map(([breed, data]) => ({
      breed,
      count: data.count,
      avgMilk: data.count > 0 ? Math.round((data.totalMilk / data.count) * 10) / 10 : 0,
    }));
  }, [animals, records]);

  return comparison;
};

export const useExpenseBreakdown = (days: number = 30) => {
  const expenses = useExpensesStore((state) => state.expenses);
  const startDate = getDaysAgo(days);

  const breakdown = useMemo(() => {
    const categoryData: Record<string, number> = {};

    expenses
      .filter((e) => e.date >= startDate)
      .forEach((e) => {
        categoryData[e.category] = (categoryData[e.category] || 0) + e.amount;
      });

    return Object.entries(categoryData).map(([category, amount]) => ({
      category,
      amount,
    }));
  }, [expenses, startDate]);

  return breakdown;
};

export const useRevenueTrends = (days: number = 30) => {
  const orders = useOrdersStore((state) => state.orders);
  const startDate = getDaysAgo(days);
  const today = getToday();

  const trends = useMemo(() => {
    const dailyData: Record<string, number> = {};

    // Initialize all dates with 0
    for (let i = 0; i < days; i++) {
      const date = getDaysAgo(i);
      dailyData[date] = 0;
    }

    // Fill in actual data
    orders
      .filter((o) => o.orderDate >= startDate && o.orderDate <= today)
      .forEach((o) => {
        dailyData[o.orderDate] = (dailyData[o.orderDate] || 0) + o.total;
      });

    // Convert to array and sort by date
    return Object.entries(dailyData)
      .map(([date, total]) => ({
        date,
        total: Math.round(total * 100) / 100,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [orders, startDate, today, days]);

  return trends;
};

export const useProductStock = () => {
  const products = useProductsStore((state) => state.products);

  const stockData = useMemo(() => {
    return products.map((p) => ({
      name: p.name,
      stock: p.stock,
      minStock: p.minStockLevel,
      unit: p.unit,
      isLow: p.stock <= p.minStockLevel,
    }));
  }, [products]);

  return stockData;
};

export const useWasteSummary = (days: number = 7) => {
  const records = useWasteStore((state) => state.records);
  const startDate = getDaysAgo(days);

  const summary = useMemo(() => {
    const filtered = records.filter((r) => r.date >= startDate);

    const totalWaste = filtered.reduce((sum, r) => sum + r.quantity, 0);
    const totalRevenue = filtered.reduce((sum, r) => sum + (r.revenue || 0), 0);

    const byUsage: Record<string, number> = {};
    filtered.forEach((r) => {
      byUsage[r.usage] = (byUsage[r.usage] || 0) + r.quantity;
    });

    return {
      totalWaste,
      totalRevenue,
      byUsage,
      avgDaily: totalWaste / days,
    };
  }, [records, startDate, days]);

  return summary;
};
