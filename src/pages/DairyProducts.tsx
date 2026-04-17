import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Package,
  AlertTriangle,
  TrendingDown,
  Cookie,
  IceCream,
  Droplet,
  Edit,
  Trash2,
  Circle,
} from 'lucide-react';
import { useProductsStore } from '@/store';
import { cn, formatCurrency } from '@/lib/utils';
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
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { ProductType } from '@/types';

const PRODUCT_ICONS: Record<ProductType, React.ElementType> = {
  Milk: Droplet,
  Ghee: Cookie,
  Curd: IceCream,
  Paneer: Circle,
  Butter: Cookie,
  Cheese: Circle,
};

const PRODUCT_COLORS: Record<ProductType, string> = {
  Milk: 'bg-blue-500',
  Ghee: 'bg-yellow-500',
  Curd: 'bg-white border-2 border-gray-200',
  Paneer: 'bg-gray-100',
  Butter: 'bg-orange-300',
  Cheese: 'bg-orange-400',
};

interface ProductFormData {
  name: ProductType;
  stock: number;
  unit: string;
  productionCost: number;
  sellingPrice: number;
  rawMilkRequired: number;
  minStockLevel: number;
  expiryDays: number;
  description: string;
}

const initialFormData: ProductFormData = {
  name: 'Milk',
  stock: 0,
  unit: 'L',
  productionCost: 0,
  sellingPrice: 0,
  rawMilkRequired: 1,
  minStockLevel: 10,
  expiryDays: 2,
  description: '',
};

export default function DairyProducts() {
  const { products, addProduct, updateProduct, deleteProduct } = useProductsStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<(typeof products)[0] | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);

  const lowStockProducts = products.filter((p) => p.stock <= p.minStockLevel);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct.id, formData);
      setEditingProduct(null);
    } else {
      addProduct(formData);
    }
    setFormData(initialFormData);
    setIsAddDialogOpen(false);
  };

  const handleEdit = (product: (typeof products)[0]) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      stock: product.stock,
      unit: product.unit,
      productionCost: product.productionCost,
      sellingPrice: product.sellingPrice,
      rawMilkRequired: product.rawMilkRequired,
      minStockLevel: product.minStockLevel,
      expiryDays: product.expiryDays,
      description: product.description || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProduct(id);
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingProduct(null);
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
          <h1 className="text-2xl font-bold">Dairy Products</h1>
          <p className="text-muted-foreground">Manage your dairy product inventory and production</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <select
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value as ProductType })}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    required
                  >
                    {(['Milk', 'Ghee', 'Curd', 'Paneer', 'Butter', 'Cheese'] as ProductType[]).map(
                      (type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit *</Label>
                  <Input
                    id="unit"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="L, kg, etc."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Current Stock *</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseFloat(e.target.value) })}
                    min={0}
                    step={0.1}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minStockLevel">Min Stock Level *</Label>
                  <Input
                    id="minStockLevel"
                    type="number"
                    value={formData.minStockLevel}
                    onChange={(e) =>
                      setFormData({ ...formData, minStockLevel: parseFloat(e.target.value) })
                    }
                    min={0}
                    step={0.1}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productionCost">Production Cost (₹) *</Label>
                  <Input
                    id="productionCost"
                    type="number"
                    value={formData.productionCost}
                    onChange={(e) =>
                      setFormData({ ...formData, productionCost: parseFloat(e.target.value) })
                    }
                    min={0}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sellingPrice">Selling Price (₹) *</Label>
                  <Input
                    id="sellingPrice"
                    type="number"
                    value={formData.sellingPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) })
                    }
                    min={0}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rawMilkRequired">Raw Milk Required (L) *</Label>
                  <Input
                    id="rawMilkRequired"
                    type="number"
                    value={formData.rawMilkRequired}
                    onChange={(e) =>
                      setFormData({ ...formData, rawMilkRequired: parseFloat(e.target.value) })
                    }
                    min={0}
                    step={0.1}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiryDays">Expiry Days *</Label>
                  <Input
                    id="expiryDays"
                    type="number"
                    value={formData.expiryDays}
                    onChange={(e) =>
                      setFormData({ ...formData, expiryDays: parseInt(e.target.value) })
                    }
                    min={1}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Product description..."
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">{editingProduct ? 'Update' : 'Add'} Product</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900"
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <h3 className="font-medium text-yellow-800 dark:text-yellow-200">
              Low Stock Warning
            </h3>
          </div>
          <p className="text-sm text-yellow-700 dark:text-yellow-300">
            {lowStockProducts.length} product(s) are running low on stock. Please restock soon.
          </p>
        </motion.div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product, index) => {
          const Icon = PRODUCT_ICONS[product.name];
          const stockPercentage = (product.stock / (product.minStockLevel * 3)) * 100;
          const isLowStock = product.stock <= product.minStockLevel;
          const profit = product.sellingPrice - product.productionCost;
          const profitMargin = (profit / product.sellingPrice) * 100;

          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={cn('overflow-hidden', isLowStock && 'border-yellow-500')}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'h-12 w-12 rounded-xl flex items-center justify-center',
                          PRODUCT_COLORS[product.name]
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-6 w-6',
                            product.name === 'Curd' ? 'text-gray-600' : 'text-white'
                          )}
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="text-sm text-muted-foreground">{product.unit}</p>
                      </div>
                    </div>
                    {isLowStock && (
                      <Badge variant="destructive" className="text-xs">
                        <TrendingDown className="h-3 w-3 mr-1" />
                        Low Stock
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Stock Level</span>
                        <span className={cn('font-medium', isLowStock && 'text-yellow-600')}>
                          {product.stock} / {product.minStockLevel * 3} {product.unit}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(stockPercentage, 100)}
                        className={cn('h-2', isLowStock && 'bg-yellow-100')}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground">Cost Price</p>
                        <p className="font-medium">{formatCurrency(product.productionCost)}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground">Selling Price</p>
                        <p className="font-medium">{formatCurrency(product.sellingPrice)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <p className="text-xs text-muted-foreground">Profit Margin</p>
                        <p
                          className={cn(
                            'font-medium',
                            profitMargin > 30 ? 'text-green-600' : 'text-orange-600'
                          )}
                        >
                          {profitMargin.toFixed(1)}%
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(product)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {products.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>No products found</p>
          <p className="text-sm">Add your first dairy product to get started</p>
        </div>
      )}

      {/* Production Summary */}
      {products.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Production Summary</CardTitle>
            <CardDescription>Overview of your dairy product operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-2xl font-bold">{products.length}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Low Stock Items</p>
                <p className="text-2xl font-bold text-yellow-600">{lowStockProducts.length}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Avg Profit Margin</p>
                <p className="text-2xl font-bold text-green-600">
                  {(
                    products.reduce(
                      (acc, p) => acc + ((p.sellingPrice - p.productionCost) / p.sellingPrice) * 100,
                      0
                    ) / products.length
                  ).toFixed(1)}
                  %
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted">
                <p className="text-sm text-muted-foreground">Total Inventory Value</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(
                    products.reduce((acc, p) => acc + p.stock * p.sellingPrice, 0)
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
