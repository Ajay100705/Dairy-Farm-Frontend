import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Calendar,
  Droplets,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronRight,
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
} from 'recharts';
import { useMilkStore, useAnimalsStore } from '@/store';
import { useMilkTrends, useBreedComparison } from '@/hooks/useDashboard';
import { cn, formatDate, formatNumber, getToday, getDaysAgo } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MilkFormData {
  animalId: string;
  date: string;
  morning: number;
  evening: number;
  fatContent: number;
  snfContent: number;
  notes: string;
}

const initialFormData: MilkFormData = {
  animalId: '',
  date: getToday(),
  morning: 0,
  evening: 0,
  fatContent: 3.5,
  snfContent: 8.5,
  notes: '',
};

export default function MilkProduction() {
  const { animals } = useAnimalsStore();
  const { records, addRecord, deleteRecord } = useMilkStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState<MilkFormData>(initialFormData);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const activeAnimals = animals.filter((a) => a.status === 'Active' || a.status === 'Pregnant');

  // Get milk trends
  const weeklyTrends = useMilkTrends(7);
  const monthlyTrends = useMilkTrends(30);
  const breedComparison = useBreedComparison();

  // Today's stats
  const todayStats = useMemo(() => {
    const todayRecords = records.filter((r) => r.date === selectedDate);
    const totalMorning = todayRecords.reduce((sum, r) => sum + r.morning, 0);
    const totalEvening = todayRecords.reduce((sum, r) => sum + r.evening, 0);
    const total = totalMorning + totalEvening;
    const avgFat =
      todayRecords.length > 0
        ? todayRecords.reduce((sum, r) => sum + (r.fatContent || 0), 0) / todayRecords.length
        : 0;

    return {
      totalMorning,
      totalEvening,
      total,
      count: todayRecords.length,
      avgFat,
    };
  }, [records, selectedDate]);

  // Compare with yesterday
  const yesterdayStats = useMemo(() => {
    const yesterday = getDaysAgo(1);
    const yesterdayRecords = records.filter((r) => r.date === yesterday);
    return yesterdayRecords.reduce((sum, r) => sum + r.total, 0);
  }, [records]);

  const dailyChange = yesterdayStats > 0 ? ((todayStats.total - yesterdayStats) / yesterdayStats) * 100 : 0;

  // Paginated records
  const sortedRecords = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const totalPages = Math.ceil(sortedRecords.length / itemsPerPage);
  const paginatedRecords = sortedRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const animal = animals.find((a) => a.id === formData.animalId);
    if (animal) {
      addRecord({
        ...formData,
        animalTagId: animal.tagId,
        total: formData.morning + formData.evening,
        recordedBy: 'Farm Staff',
      });
      setFormData(initialFormData);
      setIsAddDialogOpen(false);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      deleteRecord(id);
    }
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
          <h1 className="text-2xl font-bold">Milk Production</h1>
          <p className="text-muted-foreground">Track daily milk production and analyze trends</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Milk Production Record</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="animal">Animal *</Label>
                <Select
                  value={formData.animalId}
                  onValueChange={(value) => setFormData({ ...formData, animalId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select animal" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeAnimals.map((animal) => (
                      <SelectItem key={animal.id} value={animal.id}>
                        {animal.tagId} - {animal.breed}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="morning">Morning (L) *</Label>
                  <Input
                    id="morning"
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.morning}
                    onChange={(e) =>
                      setFormData({ ...formData, morning: parseFloat(e.target.value) || 0 })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="evening">Evening (L) *</Label>
                  <Input
                    id="evening"
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.evening}
                    onChange={(e) =>
                      setFormData({ ...formData, evening: parseFloat(e.target.value) || 0 })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fatContent">Fat Content (%)</Label>
                  <Input
                    id="fatContent"
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={formData.fatContent}
                    onChange={(e) =>
                      setFormData({ ...formData, fatContent: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="snfContent">SNF Content (%)</Label>
                  <Input
                    id="snfContent"
                    type="number"
                    step="0.1"
                    min="0"
                    max="15"
                    value={formData.snfContent}
                    onChange={(e) =>
                      setFormData({ ...formData, snfContent: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any observations..."
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Add Record</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Droplets className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Today's Production</p>
                <p className="text-xl font-bold">{formatNumber(todayStats.total)} L</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Morning</p>
                <p className="text-xl font-bold">{formatNumber(todayStats.totalMorning)} L</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
                <Calendar className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Evening</p>
                <p className="text-xl font-bold">{formatNumber(todayStats.totalEvening)} L</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'p-2 rounded-lg',
                  dailyChange >= 0
                    ? 'bg-green-100 dark:bg-green-900'
                    : 'bg-red-100 dark:bg-red-900'
                )}
              >
                {dailyChange >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Daily Change</p>
                <p
                  className={cn(
                    'text-xl font-bold',
                    dailyChange >= 0 ? 'text-green-600' : 'text-red-600'
                  )}
                >
                  {dailyChange >= 0 ? '+' : ''}
                  {formatNumber(dailyChange)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="weekly" className="space-y-4">
        <TabsList>
          <TabsTrigger value="weekly">Weekly Trend</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Trend</TabsTrigger>
          <TabsTrigger value="breed">By Breed</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Production Trend</CardTitle>
              <CardDescription>Daily milk production over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrends}>
                    <defs>
                      <linearGradient id="colorWeekly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => formatDate(value, { month: 'short', day: 'numeric' })}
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
                      fill="url(#colorWeekly)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Production Trend</CardTitle>
              <CardDescription>Daily milk production over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrends}>
                    <defs>
                      <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => formatDate(value, { month: 'short', day: 'numeric' })}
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
                      stroke="#22c55e"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorMonthly)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breed">
          <Card>
            <CardHeader>
              <CardTitle>Production by Breed</CardTitle>
              <CardDescription>Average milk production per animal by breed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={breedComparison}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="breed" className="text-xs" angle={-45} textAnchor="end" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`${value} L`, 'Avg Production']}
                    />
                    <Bar dataKey="avgMilk" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Records Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Production Records</CardTitle>
            <CardDescription>Detailed milk production records</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">Animal</th>
                  <th className="text-left py-3 px-4 font-medium">Morning</th>
                  <th className="text-left py-3 px-4 font-medium">Evening</th>
                  <th className="text-left py-3 px-4 font-medium">Total</th>
                  <th className="text-left py-3 px-4 font-medium">Fat %</th>
                  <th className="text-left py-3 px-4 font-medium">SNF %</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRecords.map((record, index) => (
                  <motion.tr
                    key={record.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b hover:bg-muted/50"
                  >
                    <td className="py-3 px-4">{formatDate(record.date)}</td>
                    <td className="py-3 px-4 font-medium">{record.animalTagId}</td>
                    <td className="py-3 px-4">{record.morning} L</td>
                    <td className="py-3 px-4">{record.evening} L</td>
                    <td className="py-3 px-4 font-medium">{record.total} L</td>
                    <td className="py-3 px-4">{record.fatContent}%</td>
                    <td className="py-3 px-4">{record.snfContent}%</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(record.id)}
                        className="text-red-600"
                      >
                        Delete
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedRecords.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Droplets className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No records found</p>
              <p className="text-sm">Add your first milk production record</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, sortedRecords.length)} of{' '}
                {sortedRecords.length} records
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
