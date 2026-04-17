import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Recycle,
  TrendingUp,
  IndianRupee,
  Leaf,
  Flame,
  ShoppingBag,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useWasteStore } from '@/store';
import { useWasteSummary } from '@/hooks/useDashboard';
import { formatDate, formatCurrency, formatNumber, getToday } from '@/lib/utils';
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
import { Badge } from '@/components/ui/badge';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import type { WasteRecord } from '@/types';

const USAGE_TYPES = ['Biogas', 'Fertilizer', 'Sold', 'Other'] as const;

const USAGE_COLORS: Record<string, string> = {
  Biogas: '#22c55e',
  Fertilizer: '#3b82f6',
  Sold: '#f59e0b',
  Other: '#6b7280',
};

const USAGE_ICONS: Record<string, React.ElementType> = {
  Biogas: Flame,
  Fertilizer: Leaf,
  Sold: ShoppingBag,
  Other: Recycle,
};

interface WasteFormData {
  date: string;
  quantity: number;
  usage: (typeof USAGE_TYPES)[number];
  revenue?: number;
  notes: string;
}

const initialFormData: WasteFormData = {
  date: getToday(),
  quantity: 0,
  usage: 'Biogas',
  revenue: undefined,
  notes: '',
};

export default function WasteManagement() {
  const { records, addRecord, updateRecord, deleteRecord } = useWasteStore();
  const summary = useWasteSummary(7);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<WasteRecord | null>(null);
  const [formData, setFormData] = useState<WasteFormData>(initialFormData);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Usage breakdown for chart
  const usageBreakdown = Object.entries(summary.byUsage).map(([usage, quantity]) => ({
    usage,
    quantity,
  }));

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
    if (editingRecord) {
      updateRecord(editingRecord.id, formData);
      setEditingRecord(null);
    } else {
      addRecord({
        ...formData,
        recordedBy: 'Farm Staff',
      });
    }
    setFormData(initialFormData);
    setIsAddDialogOpen(false);
  };

  const handleEdit = (record: WasteRecord) => {
    setEditingRecord(record);
    setFormData({
      date: record.date,
      quantity: record.quantity,
      usage: record.usage as (typeof USAGE_TYPES)[number],
      revenue: record.revenue,
      notes: record.notes || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      deleteRecord(id);
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingRecord(null);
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
          <h1 className="text-2xl font-bold">Waste Management</h1>
          <p className="text-muted-foreground">
            Track gobar production and manage waste utilization
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingRecord ? 'Edit Record' : 'Add Waste Record'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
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
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (kg) *</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: parseFloat(e.target.value) })
                  }
                  min={0}
                  step={0.1}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="usage">Usage *</Label>
                <Select
                  value={formData.usage}
                  onValueChange={(value: (typeof USAGE_TYPES)[number]) =>
                    setFormData({ ...formData, usage: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USAGE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {formData.usage === 'Sold' && (
                <div className="space-y-2">
                  <Label htmlFor="revenue">Revenue (₹)</Label>
                  <Input
                    id="revenue"
                    type="number"
                    value={formData.revenue || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        revenue: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    min={0}
                    placeholder="Enter revenue from sale"
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional information..."
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">{editingRecord ? 'Update' : 'Add'} Record</Button>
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
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <Recycle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weekly Production</p>
                <p className="text-xl font-bold">{formatNumber(summary.totalWaste)} kg</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Daily</p>
                <p className="text-xl font-bold">{formatNumber(summary.avgDaily)} kg</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <IndianRupee className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weekly Revenue</p>
                <p className="text-xl font-bold">{formatCurrency(summary.totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
                <Flame className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">For Biogas</p>
                <p className="text-xl font-bold">
                  {formatNumber(summary.byUsage['Biogas'] || 0)} kg
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Usage Distribution</CardTitle>
            <CardDescription>How waste is being utilized</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={usageBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="quantity"
                    nameKey="usage"
                  >
                    {usageBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={USAGE_COLORS[entry.usage]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`${value} kg`, 'Quantity']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {usageBreakdown.map((item) => (
                <div key={item.usage} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: USAGE_COLORS[item.usage] }}
                  />
                  <span className="text-sm">{item.usage}</span>
                  <span className="text-sm font-medium ml-auto">{item.quantity} kg</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Production</CardTitle>
            <CardDescription>Daily waste production (last 7 days)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sortedRecords.slice(0, 7).reverse()}>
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
                    formatter={(value: number) => [`${value} kg`, 'Quantity']}
                    labelFormatter={(label) => formatDate(label)}
                  />
                  <Bar dataKey="quantity" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {USAGE_TYPES.map((usage) => {
          const Icon = USAGE_ICONS[usage];
          const quantity = summary.byUsage[usage] || 0;
          const percentage =
            summary.totalWaste > 0 ? (quantity / summary.totalWaste) * 100 : 0;

          return (
            <Card key={usage}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: `${USAGE_COLORS[usage]}20` }}
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{ color: USAGE_COLORS[usage] }}
                    />
                  </div>
                  <span className="font-medium">{usage}</span>
                </div>
                <p className="text-2xl font-bold">{formatNumber(quantity)} kg</p>
                <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% of total</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Waste Records</CardTitle>
          <CardDescription>Detailed waste management records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">Quantity</th>
                  <th className="text-left py-3 px-4 font-medium">Usage</th>
                  <th className="text-left py-3 px-4 font-medium">Revenue</th>
                  <th className="text-left py-3 px-4 font-medium">Notes</th>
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
                    <td className="py-3 px-4 font-medium">{record.quantity} kg</td>
                    <td className="py-3 px-4">
                      <Badge
                        variant="secondary"
                        style={{
                          backgroundColor: `${USAGE_COLORS[record.usage]}20`,
                          color: USAGE_COLORS[record.usage],
                        }}
                      >
                        {record.usage}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      {record.revenue ? formatCurrency(record.revenue) : '-'}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{record.notes || '-'}</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(record)}
                        className="mr-1"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(record.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedRecords.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Recycle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No records found</p>
              <p className="text-sm">Add your first waste record</p>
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
