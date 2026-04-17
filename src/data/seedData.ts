import type {
  Animal,
  MilkRecord,
  DairyProduct,
  WasteRecord,
  Order,
  Customer,
  Expense,
} from '@/types';

// Sample Animals Data
export const sampleAnimals: Omit<Animal, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    tagId: 'COW-001',
    type: 'Cow',
    breed: 'Holstein Friesian',
    age: 36,
    weight: 580,
    healthStatus: 'Excellent',
    status: 'Active',
    milkCapacity: 25,
    purchaseDate: '2023-01-15',
    purchasePrice: 45000,
    lastVaccination: '2024-01-10',
    nextVaccination: '2024-04-10',
  },
  {
    tagId: 'COW-002',
    type: 'Cow',
    breed: 'Jersey',
    age: 28,
    weight: 420,
    healthStatus: 'Good',
    status: 'Pregnant',
    milkCapacity: 18,
    purchaseDate: '2023-03-20',
    purchasePrice: 38000,
    pregnancyStartDate: '2023-12-01',
    expectedDeliveryDate: '2024-09-01',
    lastVaccination: '2024-02-05',
    nextVaccination: '2024-05-05',
  },
  {
    tagId: 'BUF-001',
    type: 'Buffalo',
    breed: 'Murrah',
    age: 48,
    weight: 650,
    healthStatus: 'Excellent',
    status: 'Active',
    milkCapacity: 12,
    purchaseDate: '2022-08-10',
    purchasePrice: 55000,
    lastVaccination: '2024-01-20',
    nextVaccination: '2024-04-20',
  },
  {
    tagId: 'COW-003',
    type: 'Cow',
    breed: 'Gir',
    age: 42,
    weight: 520,
    healthStatus: 'Good',
    status: 'Active',
    milkCapacity: 15,
    purchaseDate: '2022-11-05',
    purchasePrice: 42000,
    lastVaccination: '2024-02-15',
    nextVaccination: '2024-05-15',
  },
  {
    tagId: 'BUF-002',
    type: 'Buffalo',
    breed: 'Surti',
    age: 32,
    weight: 480,
    healthStatus: 'Fair',
    status: 'Sick',
    milkCapacity: 8,
    purchaseDate: '2023-05-12',
    purchasePrice: 35000,
    notes: 'Under treatment for mastitis',
    lastVaccination: '2024-01-05',
    nextVaccination: '2024-04-05',
  },
  {
    tagId: 'COW-004',
    type: 'Cow',
    breed: 'Sahiwal',
    age: 24,
    weight: 450,
    healthStatus: 'Excellent',
    status: 'Active',
    milkCapacity: 12,
    purchaseDate: '2023-07-18',
    purchasePrice: 32000,
    lastVaccination: '2024-02-20',
    nextVaccination: '2024-05-20',
  },
  {
    tagId: 'COW-005',
    type: 'Cow',
    breed: 'Holstein Friesian',
    age: 30,
    weight: 560,
    healthStatus: 'Good',
    status: 'Pregnant',
    milkCapacity: 22,
    purchaseDate: '2023-02-28',
    purchasePrice: 48000,
    pregnancyStartDate: '2023-11-15',
    expectedDeliveryDate: '2024-08-15',
    lastVaccination: '2024-01-25',
    nextVaccination: '2024-04-25',
  },
  {
    tagId: 'BUF-003',
    type: 'Buffalo',
    breed: 'Murrah',
    age: 54,
    weight: 680,
    healthStatus: 'Good',
    status: 'Active',
    milkCapacity: 14,
    purchaseDate: '2022-05-20',
    purchasePrice: 60000,
    lastVaccination: '2024-02-10',
    nextVaccination: '2024-05-10',
  },
];

// Sample Milk Records (Last 7 days)
export const generateSampleMilkRecords = (animals: Animal[]): Omit<MilkRecord, 'id' | 'createdAt'>[] => {
  const records: Omit<MilkRecord, 'id' | 'createdAt'>[] = [];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    animals.forEach((animal) => {
      if (animal.status === 'Active' || animal.status === 'Pregnant') {
        const baseCapacity = animal.milkCapacity;
        const morning = Math.max(0, baseCapacity * 0.6 + (Math.random() - 0.5) * 2);
        const evening = Math.max(0, baseCapacity * 0.4 + (Math.random() - 0.5) * 2);
        
        records.push({
          animalId: animal.id,
          animalTagId: animal.tagId,
          date: dateStr,
          morning: Math.round(morning * 10) / 10,
          evening: Math.round(evening * 10) / 10,
          total: Math.round((morning + evening) * 10) / 10,
          fatContent: Math.round((3.5 + Math.random() * 1) * 10) / 10,
          snfContent: Math.round((8.2 + Math.random() * 0.5) * 10) / 10,
          recordedBy: 'Farm Staff',
        });
      }
    });
  }
  
  return records;
};

// Sample Dairy Products
export const sampleProducts: Omit<DairyProduct, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Milk',
    stock: 250,
    unit: 'L',
    productionCost: 35,
    sellingPrice: 55,
    rawMilkRequired: 1,
    minStockLevel: 50,
    expiryDays: 2,
    description: 'Fresh farm milk',
  },
  {
    name: 'Ghee',
    stock: 45,
    unit: 'kg',
    productionCost: 450,
    sellingPrice: 750,
    rawMilkRequired: 20,
    minStockLevel: 10,
    expiryDays: 180,
    description: 'Pure desi ghee',
  },
  {
    name: 'Curd',
    stock: 80,
    unit: 'kg',
    productionCost: 40,
    sellingPrice: 70,
    rawMilkRequired: 1,
    minStockLevel: 20,
    expiryDays: 5,
    description: 'Fresh curd',
  },
  {
    name: 'Paneer',
    stock: 25,
    unit: 'kg',
    productionCost: 280,
    sellingPrice: 450,
    rawMilkRequired: 7,
    minStockLevel: 10,
    expiryDays: 7,
    description: 'Fresh paneer',
  },
  {
    name: 'Butter',
    stock: 15,
    unit: 'kg',
    productionCost: 350,
    sellingPrice: 550,
    rawMilkRequired: 15,
    minStockLevel: 5,
    expiryDays: 30,
    description: 'Fresh butter',
  },
];

// Sample Waste Records
export const sampleWasteRecords: Omit<WasteRecord, 'id' | 'createdAt'>[] = [
  {
    date: '2024-03-24',
    quantity: 180,
    usage: 'Biogas',
    notes: 'Daily collection for biogas plant',
    recordedBy: 'Farm Staff',
  },
  {
    date: '2024-03-23',
    quantity: 175,
    usage: 'Biogas',
    notes: 'Daily collection for biogas plant',
    recordedBy: 'Farm Staff',
  },
  {
    date: '2024-03-22',
    quantity: 190,
    usage: 'Fertilizer',
    revenue: 1200,
    notes: 'Sold to local farmers',
    recordedBy: 'Farm Staff',
  },
  {
    date: '2024-03-21',
    quantity: 170,
    usage: 'Biogas',
    notes: 'Daily collection for biogas plant',
    recordedBy: 'Farm Staff',
  },
  {
    date: '2024-03-20',
    quantity: 185,
    usage: 'Biogas',
    notes: 'Daily collection for biogas plant',
    recordedBy: 'Farm Staff',
  },
];

// Sample Customers
export const sampleCustomers: Omit<Customer, 'id' | 'createdAt'>[] = [
  {
    name: 'Rahul Sharma',
    phone: '9876543210',
    email: 'rahul.sharma@email.com',
    address: '123 Main Street, Sector 15',
    city: 'Gurgaon',
  },
  {
    name: 'Priya Patel',
    phone: '9876543211',
    email: 'priya.patel@email.com',
    address: '456 Park Avenue, Block C',
    city: 'Delhi',
  },
  {
    name: 'Amit Kumar',
    phone: '9876543212',
    address: '789 Market Road, Phase 2',
    city: 'Noida',
  },
  {
    name: 'Sunita Devi',
    phone: '9876543213',
    address: '321 Temple Lane, Old City',
    city: 'Faridabad',
  },
];

// Sample Orders
export const sampleOrders: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    orderNumber: 'ORD-2024-001',
    customerId: '1',
    customerName: 'Rahul Sharma',
    customerPhone: '9876543210',
    items: [
      {
        id: 'item-1',
        productId: '1',
        productName: 'Milk',
        quantity: 10,
        unit: 'L',
        unitPrice: 55,
        totalPrice: 550,
      },
      {
        id: 'item-2',
        productId: '3',
        productName: 'Curd',
        quantity: 2,
        unit: 'kg',
        unitPrice: 70,
        totalPrice: 140,
      },
    ],
    subtotal: 690,
    discount: 0,
    tax: 34.5,
    total: 724.5,
    status: 'Delivered',
    paymentStatus: 'Paid',
    orderDate: '2024-03-20',
    deliveryDate: '2024-03-21',
    deliveryAddress: '123 Main Street, Sector 15, Gurgaon',
  },
  {
    orderNumber: 'ORD-2024-002',
    customerId: '2',
    customerName: 'Priya Patel',
    customerPhone: '9876543211',
    items: [
      {
        id: 'item-3',
        productId: '2',
        productName: 'Ghee',
        quantity: 2,
        unit: 'kg',
        unitPrice: 750,
        totalPrice: 1500,
      },
      {
        id: 'item-4',
        productId: '4',
        productName: 'Paneer',
        quantity: 3,
        unit: 'kg',
        unitPrice: 450,
        totalPrice: 1350,
      },
    ],
    subtotal: 2850,
    discount: 100,
    tax: 137.5,
    total: 2887.5,
    status: 'Processing',
    paymentStatus: 'Pending',
    orderDate: '2024-03-23',
    deliveryAddress: '456 Park Avenue, Block C, Delhi',
  },
  {
    orderNumber: 'ORD-2024-003',
    customerId: '3',
    customerName: 'Amit Kumar',
    customerPhone: '9876543212',
    items: [
      {
        id: 'item-5',
        productId: '1',
        productName: 'Milk',
        quantity: 5,
        unit: 'L',
        unitPrice: 55,
        totalPrice: 275,
      },
    ],
    subtotal: 275,
    discount: 0,
    tax: 13.75,
    total: 288.75,
    status: 'Pending',
    paymentStatus: 'Pending',
    orderDate: '2024-03-24',
    deliveryAddress: '789 Market Road, Phase 2, Noida',
  },
  {
    orderNumber: 'ORD-2024-004',
    customerId: '4',
    customerName: 'Sunita Devi',
    customerPhone: '9876543213',
    items: [
      {
        id: 'item-6',
        productId: '3',
        productName: 'Curd',
        quantity: 5,
        unit: 'kg',
        unitPrice: 70,
        totalPrice: 350,
      },
      {
        id: 'item-7',
        productId: '5',
        productName: 'Butter',
        quantity: 1,
        unit: 'kg',
        unitPrice: 550,
        totalPrice: 550,
      },
    ],
    subtotal: 900,
    discount: 50,
    tax: 42.5,
    total: 892.5,
    status: 'Shipped',
    paymentStatus: 'Partial',
    orderDate: '2024-03-22',
    deliveryDate: '2024-03-24',
    deliveryAddress: '321 Temple Lane, Old City, Faridabad',
  },
];

// Sample Expenses
export const sampleExpenses: Omit<Expense, 'id' | 'createdAt'>[] = [
  {
    category: 'Feed',
    amount: 15000,
    date: '2024-03-24',
    description: 'Monthly cattle feed purchase',
    vendor: 'Agro Feed Suppliers',
    receiptNumber: 'INV-2024-045',
    paidBy: 'Farm Owner',
  },
  {
    category: 'Medical',
    amount: 3500,
    date: '2024-03-22',
    description: 'Veterinary consultation and medicines',
    vendor: 'Dr. Singh Veterinary Clinic',
    receiptNumber: 'REC-2024-023',
    paidBy: 'Farm Manager',
  },
  {
    category: 'Labor',
    amount: 25000,
    date: '2024-03-01',
    description: 'Monthly staff salaries',
    paidBy: 'Farm Owner',
  },
  {
    category: 'Maintenance',
    amount: 5000,
    date: '2024-03-20',
    description: 'Shed repairs and maintenance',
    vendor: 'Local Contractors',
    receiptNumber: 'INV-2024-044',
    paidBy: 'Farm Manager',
  },
  {
    category: 'Utilities',
    amount: 3500,
    date: '2024-03-15',
    description: 'Electricity bill',
    vendor: 'State Electricity Board',
    receiptNumber: 'EB-2024-034',
    paidBy: 'Farm Owner',
  },
  {
    category: 'Feed',
    amount: 8000,
    date: '2024-03-10',
    description: 'Green fodder purchase',
    vendor: 'Local Farmers',
    receiptNumber: 'REC-2024-021',
    paidBy: 'Farm Manager',
  },
  {
    category: 'Transportation',
    amount: 2500,
    date: '2024-03-18',
    description: 'Product delivery charges',
    vendor: 'Quick Transport',
    receiptNumber: 'INV-2024-043',
    paidBy: 'Farm Manager',
  },
];

// Function to seed all data
export const seedAllData = (
  addAnimal: (animal: Omit<Animal, 'id' | 'createdAt' | 'updatedAt'>) => void,
  addProduct: (product: Omit<DairyProduct, 'id' | 'createdAt' | 'updatedAt'>) => void,
  addWasteRecord: (record: Omit<WasteRecord, 'id' | 'createdAt'>) => void,
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void,
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => void,
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void
) => {
  // Seed animals
  sampleAnimals.forEach(addAnimal);
  
  // Seed products
  sampleProducts.forEach(addProduct);
  
  // Seed waste records
  sampleWasteRecords.forEach(addWasteRecord);
  
  // Seed customers
  sampleCustomers.forEach(addCustomer);
  
  // Seed orders
  sampleOrders.forEach(addOrder);
  
  // Seed expenses
  sampleExpenses.forEach(addExpense);
};
