import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  FileText,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calendar,
  PieChart,
  LineChart,
  IndianRupee,
  Droplets,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart as RePieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAnimalsStore, useMilkStore, useOrdersStore, useExpensesStore } from '@/store';
import {
  useMilkTrends,
  useExpenseBreakdown,
  useRevenueTrends,
  useBreedComparison,
} from '@/hooks/useDashboard';
import { cn, formatDate, formatCurrency, formatNumber, exportToCSV, getDaysAgo } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
type ReportPeriod = '7days' | '30days' | '90days' | '1year';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function Reports() {
  const [period, setPeriod] = useState<ReportPeriod>('30days');
  const { animals } = useAnimalsStore();
  const { records: milkRecords } = useMilkStore();
  const { orders } = useOrdersStore();
  const { expenses } = useExpensesStore();

  const days = {
    '7days': 7,
    '30days': 30,
    '90days': 90,
    '1year': 365,
  }[period];

  const startDate = getDaysAgo(days);

  // Data for charts
  const milkTrends = useMilkTrends(days);
  const expenseBreakdown = useExpenseBreakdown(days);
  const revenueTrends = useRevenueTrends(days);
  const breedComparison = useBreedComparison();

  // Summary stats
  const summary = useMemo(() => {
    const periodMilkRecords = milkRecords.filter((r) => r.date >= startDate);
    const periodOrders = orders.filter((o) => o.orderDate >= startDate);
    const periodExpenses = expenses.filter((e) => e.date >= startDate);

    const totalMilk = periodMilkRecords.reduce((sum, r) => sum + r.total, 0);
    const totalRevenue = periodOrders.reduce((sum, o) => sum + o.total, 0);
    const totalExpenses = periodExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalRevenue - totalExpenses;

    // Compare with previous period
    const prevStartDate = getDaysAgo(days * 2);
    const prevMilkRecords = milkRecords.filter(
      (r) => r.date >= prevStartDate && r.date < startDate
    );
    const prevOrders = orders.filter((o) => o.orderDate >= prevStartDate && o.orderDate < startDate);
    const prevExpenses = expenses.filter((e) => e.date >= prevStartDate && e.date < startDate);

    const prevTotalMilk = prevMilkRecords.reduce((sum, r) => sum + r.total, 0);
    const prevTotalRevenue = prevOrders.reduce((sum, o) => sum + o.total, 0);
    const prevTotalExpenses = prevExpenses.reduce((sum, e) => sum + e.amount, 0);
    const prevNetProfit = prevTotalRevenue - prevTotalExpenses;

    return {
      totalMilk,
      milkChange: prevTotalMilk > 0 ? ((totalMilk - prevTotalMilk) / prevTotalMilk) * 100 : 0,
      totalRevenue,
      revenueChange: prevTotalRevenue > 0 ? ((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100 : 0,
      totalExpenses,
      expenseChange: prevTotalExpenses > 0 ? ((totalExpenses - prevTotalExpenses) / prevTotalExpenses) * 100 : 0,
      netProfit,
      profitChange: prevNetProfit !== 0 ? ((netProfit - prevNetProfit) / Math.abs(prevNetProfit)) * 100 : 0,
      orderCount: periodOrders.length,
      avgOrderValue: periodOrders.length > 0 ? totalRevenue / periodOrders.length : 0,
    };
  }, [milkRecords, orders, expenses, startDate, days]);

  // Export functions
  const exportMilkData = () => {
    const data = milkTrends.map((t) => ({
      Date: t.date,
      'Total Production (L)': t.total,
    }));
    exportToCSV(data, `milk-production-${period}.csv`);
  };

  const exportRevenueData = () => {
    const data = revenueTrends.map((t) => ({
      Date: t.date,
      Revenue: t.total,
    }));
    exportToCSV(data, `revenue-report-${period}.csv`);
  };

  const exportExpenseData = () => {
    const data = expenseBreakdown.map((e) => ({
      Category: e.category,
      Amount: e.amount,
    }));
    exportToCSV(data, `expense-report-${period}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive insights into your farm operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={(v) => setPeriod(v as ReportPeriod)}>
            <SelectTrigger className="w-[160px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Droplets className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Milk Production</p>
                <p className="text-xl font-bold">{formatNumber(summary.totalMilk)} L</p>
                {summary.milkChange !== 0 && (
                  <p
                    className={cn(
                      'text-xs',
                      summary.milkChange >= 0 ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {summary.milkChange >= 0 ? '+' : ''}
                    {summary.milkChange.toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <IndianRupee className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-xl font-bold">{formatCurrency(summary.totalRevenue)}</p>
                {summary.revenueChange !== 0 && (
                  <p
                    className={cn(
                      'text-xs',
                      summary.revenueChange >= 0 ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {summary.revenueChange >= 0 ? '+' : ''}
                    {summary.revenueChange.toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
                <TrendingDown className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expenses</p>
                <p className="text-xl font-bold">{formatCurrency(summary.totalExpenses)}</p>
                {summary.expenseChange !== 0 && (
                  <p
                    className={cn(
                      'text-xs',
                      summary.expenseChange <= 0 ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {summary.expenseChange >= 0 ? '+' : ''}
                    {summary.expenseChange.toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Net Profit</p>
                <p className="text-xl font-bold">{formatCurrency(summary.netProfit)}</p>
                {summary.profitChange !== 0 && (
                  <p
                    className={cn(
                      'text-xs',
                      summary.profitChange >= 0 ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {summary.profitChange >= 0 ? '+' : ''}
                    {summary.profitChange.toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Tabs */}
      <Tabs defaultValue="milk" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:w-auto">
          <TabsTrigger value="milk">Milk Production</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="animals">Animals</TabsTrigger>
        </TabsList>

        {/* Milk Production Tab */}
        <TabsContent value="milk">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Milk Production Report</CardTitle>
                <CardDescription>Daily milk production over the selected period</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={exportMilkData}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={milkTrends}>
                    <defs>
                      <linearGradient id="colorMilkReport" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        formatDate(value, { month: 'short', day: 'numeric' })
                      }
                      className="text-xs"
                    />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`${value} L`, 'Production']}
                      labelFormatter={(label) => formatDate(label)}
                    />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorMilkReport)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Total Production</p>
                  <p className="text-2xl font-bold">{formatNumber(summary.totalMilk)} L</p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Daily Average</p>
                  <p className="text-2xl font-bold">
                    {formatNumber(summary.totalMilk / days)} L
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Active Animals</p>
                  <p className="text-2xl font-bold">
                    {animals.filter((a) => a.status === 'Active').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Revenue Report</CardTitle>
                <CardDescription>Daily revenue from sales over the selected period</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={exportRevenueData}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueTrends}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        formatDate(value, { month: 'short', day: 'numeric' })
                      }
                      className="text-xs"
                    />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => formatDate(label)}
                    />
                    <Bar dataKey="total" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">{formatCurrency(summary.totalRevenue)}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{summary.orderCount}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Avg Order Value</p>
                  <p className="text-2xl font-bold">{formatCurrency(summary.avgOrderValue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Expense Report</CardTitle>
                <CardDescription>Expense breakdown by category</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={exportExpenseData}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={expenseBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="amount"
                        nameKey="category"
                      >
                        {expenseBreakdown.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [formatCurrency(value), 'Amount']}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {expenseBreakdown.map((item, index) => (
                    <div key={item.category} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="font-medium">{item.category}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(item.amount)}</p>
                        <p className="text-sm text-muted-foreground">
                          {((item.amount / summary.totalExpenses) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold">{formatCurrency(summary.totalExpenses)}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Expense Categories</p>
                  <p className="text-2xl font-bold">{expenseBreakdown.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Animals Tab */}
        <TabsContent value="animals">
          <Card>
            <CardHeader>
              <CardTitle>Animal Productivity Report</CardTitle>
              <CardDescription>Milk production by breed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={breedComparison} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs" />
                    <YAxis dataKey="breed" type="category" className="text-xs" width={100} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number, name: string) => {
                        if (name === 'avgMilk') return [`${value} L/day`, 'Avg Production'];
                        return [value, name];
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" name="Animal Count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="avgMilk" name="Avg Milk (L/day)" fill="#22c55e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Total Animals</p>
                  <p className="text-2xl font-bold">{animals.length}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Breeds</p>
                  <p className="text-2xl font-bold">{breedComparison.length}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">Avg per Animal</p>
                  <p className="text-2xl font-bold">
                    {breedComparison.length > 0
                      ? (
                          breedComparison.reduce((acc, b) => acc + b.avgMilk, 0) /
                          breedComparison.length
                        ).toFixed(1)
                      : 0}{' '}
                    L
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Export */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Export</CardTitle>
          <CardDescription>Download reports in various formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={exportMilkData}>
              <FileText className="h-6 w-6" />
              <span className="text-sm">Milk Report</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={exportRevenueData}>
              <BarChart3 className="h-6 w-6" />
              <span className="text-sm">Revenue Report</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" onClick={exportExpenseData}>
              <PieChart className="h-6 w-6" />
              <span className="text-sm">Expense Report</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2">
              <LineChart className="h-6 w-6" />
              <span className="text-sm">Full Report</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
