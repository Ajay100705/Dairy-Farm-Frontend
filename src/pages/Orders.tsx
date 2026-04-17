import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  ShoppingCart,
  Search,
  Eye,
  CheckCircle2,
  Truck,
  Package,
  IndianRupee,
  Clock,
  ChevronLeft,
  ChevronRight,
  XCircle,
} from 'lucide-react';
import { useOrdersStore, useProductsStore } from '@/store';
import { cn, formatDate, formatCurrency, getStatusColor, getToday } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import type { Order, OrderStatus, OrderItem } from '@/types';

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const { orders, customers, addOrder, updateOrderStatus, updatePaymentStatus } = useOrdersStore();
  const { products } = useProductsStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form state for new order
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerPhone.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'Pending').length,
    processing: orders.filter((o) => o.status === 'Processing').length,
    shipped: orders.filter((o) => o.status === 'Shipped').length,
    delivered: orders.filter((o) => o.status === 'Delivered').length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
    pendingRevenue: orders
      .filter((o) => o.status === 'Pending' || o.status === 'Processing')
      .reduce((sum, o) => sum + o.total, 0),
  };

  const handleAddItem = () => {
    setOrderItems([
      ...orderItems,
      {
        id: crypto.randomUUID(),
        productId: '',
        productName: '',
        quantity: 1,
        unit: '',
        unitPrice: 0,
        totalPrice: 0,
      },
    ]);
  };

  const handleUpdateItem = (index: number, updates: Partial<OrderItem>) => {
    const updatedItems = [...orderItems];
    updatedItems[index] = { ...updatedItems[index], ...updates };
    if (updates.productId) {
      const product = products.find((p) => p.id === updates.productId);
      if (product) {
        updatedItems[index].productName = product.name;
        updatedItems[index].unit = product.unit;
        updatedItems[index].unitPrice = product.sellingPrice;
        updatedItems[index].totalPrice = product.sellingPrice * updatedItems[index].quantity;
      }
    }
    if (updates.quantity) {
      updatedItems[index].totalPrice = updatedItems[index].unitPrice * updates.quantity;
    }
    setOrderItems(updatedItems);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === selectedCustomer);
    if (customer && orderItems.length > 0) {
      const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
      const tax = subtotal * 0.05; // 5% tax
      const total = subtotal + tax;

      addOrder({
        orderNumber: `ORD-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
        customerId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone,
        items: orderItems,
        subtotal,
        discount: 0,
        tax,
        total,
        status: 'Pending',
        paymentStatus: 'Pending',
        orderDate: getToday(),
        deliveryAddress: deliveryAddress || customer.address,
      });

      // Reset form
      setSelectedCustomer('');
      setOrderItems([]);
      setDeliveryAddress('');
      setIsAddDialogOpen(false);
    }
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      Pending: 'Processing',
      Processing: 'Shipped',
      Shipped: 'Delivered',
      Delivered: null,
      Cancelled: null,
    };
    return statusFlow[currentStatus];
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
          <h1 className="text-2xl font-bold">Sales & Orders</h1>
          <p className="text-muted-foreground">Manage customer orders and track deliveries</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Order</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customer">Customer *</Label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} - {customer.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryAddress">Delivery Address</Label>
                <Input
                  id="deliveryAddress"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter delivery address (optional)"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Order Items *</Label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Item
                  </Button>
                </div>

                {orderItems.map((item, index) => (
                  <div key={item.id} className="flex gap-2 items-start p-3 rounded-lg bg-muted">
                    <div className="flex-1">
                      <Select
                        value={item.productId}
                        onValueChange={(value) => handleUpdateItem(index, { productId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} - {formatCurrency(product.sellingPrice)}/{product.unit}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          handleUpdateItem(index, { quantity: parseFloat(e.target.value) })
                        }
                        placeholder="Qty"
                      />
                    </div>
                    <div className="w-32 pt-2">
                      <p className="text-sm font-medium">{formatCurrency(item.totalPrice)}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(index)}
                      className="text-red-600"
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {orderItems.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No items added. Click "Add Item" to add products.
                  </p>
                )}
              </div>

              {orderItems.length > 0 && (
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>
                      {formatCurrency(orderItems.reduce((sum, item) => sum + item.totalPrice, 0))}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (5%):</span>
                    <span>
                      {formatCurrency(
                        orderItems.reduce((sum, item) => sum + item.totalPrice, 0) * 0.05
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total:</span>
                    <span>
                      {formatCurrency(
                        orderItems.reduce((sum, item) => sum + item.totalPrice, 0) * 1.05
                      )}
                    </span>
                  </div>
                </div>
              )}

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={orderItems.length === 0 || !selectedCustomer}>
                  Create Order
                </Button>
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
                <ShoppingCart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-xl font-bold">{stats.pending}</p>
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
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-xl font-bold">{formatCurrency(stats.totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
                <Package className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Revenue</p>
                <p className="text-xl font-bold">{formatCurrency(stats.pendingRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order number, customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as OrderStatus | 'all')}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {ORDER_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Order #</th>
                  <th className="text-left py-3 px-4 font-medium">Customer</th>
                  <th className="text-left py-3 px-4 font-medium">Date</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Payment</th>
                  <th className="text-right py-3 px-4 font-medium">Total</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map((order, index) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b hover:bg-muted/50"
                  >
                    <td className="py-3 px-4 font-medium">{order.orderNumber}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">{formatDate(order.orderDate)}</td>
                    <td className="py-3 px-4">
                      <Badge
                        variant="secondary"
                        className={cn('text-white', getStatusColor(order.status))}
                      >
                        {order.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          order.paymentStatus === 'Paid' && 'border-green-500 text-green-600',
                          order.paymentStatus === 'Pending' && 'border-yellow-500 text-yellow-600',
                          order.paymentStatus === 'Partial' && 'border-blue-500 text-blue-600'
                        )}
                      >
                        {order.paymentStatus}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {getNextStatus(order.status) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateOrderStatus(order.id, getNextStatus(order.status)!)
                            }
                          >
                            {order.status === 'Pending' && <CheckCircle2 className="h-4 w-4" />}
                            {order.status === 'Processing' && <Truck className="h-4 w-4" />}
                            {order.status === 'Shipped' && <Package className="h-4 w-4" />}
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setViewingOrder(order)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedOrders.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No orders found</p>
              <p className="text-sm">Create your first order to get started</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of{' '}
                {filteredOrders.length} orders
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

      {/* View Order Dialog */}
      <Dialog open={!!viewingOrder} onOpenChange={() => setViewingOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {viewingOrder && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="text-xl font-bold">{viewingOrder.orderNumber}</p>
                </div>
                <Badge
                  variant="secondary"
                  className={cn('text-white', getStatusColor(viewingOrder.status))}
                >
                  {viewingOrder.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{viewingOrder.customerName}</p>
                  <p className="text-sm">{viewingOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium">{formatDate(viewingOrder.orderDate)}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Delivery Address</p>
                <p className="font-medium">{viewingOrder.deliveryAddress}</p>
              </div>

              <div className="border rounded-lg">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left py-2 px-4 text-sm font-medium">Product</th>
                      <th className="text-right py-2 px-4 text-sm font-medium">Qty</th>
                      <th className="text-right py-2 px-4 text-sm font-medium">Price</th>
                      <th className="text-right py-2 px-4 text-sm font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewingOrder.items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="py-2 px-4">{item.productName}</td>
                        <td className="py-2 px-4 text-right">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-2 px-4 text-right">{formatCurrency(item.unitPrice)}</td>
                        <td className="py-2 px-4 text-right">{formatCurrency(item.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(viewingOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Discount:</span>
                  <span>{formatCurrency(viewingOrder.discount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax:</span>
                  <span>{formatCurrency(viewingOrder.tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Total:</span>
                  <span>{formatCurrency(viewingOrder.total)}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                {viewingOrder.paymentStatus !== 'Paid' && (
                  <Button
                    onClick={() => {
                      updatePaymentStatus(viewingOrder.id, 'Paid');
                      setViewingOrder({ ...viewingOrder, paymentStatus: 'Paid' });
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark as Paid
                  </Button>
                )}
                {getNextStatus(viewingOrder.status) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      updateOrderStatus(viewingOrder.id, getNextStatus(viewingOrder.status)!);
                      setViewingOrder({
                        ...viewingOrder,
                        status: getNextStatus(viewingOrder.status)!,
                      });
                    }}
                  >
                    Update Status
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
