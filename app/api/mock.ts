// Mock Database and API Client
// When the real backend API is ready, replace these methods with actual fetch calls.

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'vendor';
  vendorId?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  status: 'active' | 'draft';
  vendorId: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  orderDate: string;
  vendorId: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  status: 'Pending' | 'Active' | 'Suspended';
  joinDate: string;
  totalSales: number;
  totalProducts: number;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

// In-memory mock database state
let users: User[] = [
  { id: '1', email: 'admin@grocy.com', name: 'Jane Doe', role: 'super_admin' },
  { id: '2', email: 'vendor@grocy.com', name: 'Fresh Farms Ltd', role: 'vendor', vendorId: 'v1' },
  { id: '3', email: 'organic@grocy.com', name: 'Organic Delights', role: 'vendor', vendorId: 'v2' },
];

let passwords: Record<string, string> = {
  'admin@grocy.com': 'password',
  'vendor@grocy.com': 'password',
  'organic@grocy.com': 'password',
};

let products: Product[] = [
  { id: 'p1', name: 'Organic Red Tomatoes', price: 3.99, stock: 150, description: 'Fresh organic red tomatoes sourced locally.', category: 'Vegetables', status: 'active', vendorId: 'v1' },
  { id: 'p2', name: 'Fresh Milk 1L', price: 2.49, stock: 80, description: 'Whole pasteurized farm-fresh milk.', category: 'Dairy', status: 'active', vendorId: 'v1' },
  { id: 'p3', name: 'Crisp Lettuce', price: 1.99, stock: 200, description: 'Green leafy lettuce, washed and packed.', category: 'Vegetables', status: 'active', vendorId: 'v1' },
  { id: 'p4', name: 'Free-Range Eggs (12pk)', price: 4.99, stock: 45, description: 'Grade A farm free-range brown eggs.', category: 'Dairy', status: 'active', vendorId: 'v1' },
  { id: 'p5', name: 'Organic Avocados', price: 5.99, stock: 60, description: 'Pack of 3 organic ripe avocados.', category: 'Fruits', status: 'draft', vendorId: 'v1' },
  { id: 'p6', name: 'Gala Apples 1kg', price: 3.49, stock: 120, description: 'Sweet and crunchy Gala apples.', category: 'Fruits', status: 'active', vendorId: 'v2' },
  { id: 'p7', name: 'Organic Bananas 1kg', price: 2.99, stock: 90, description: 'Imported fresh organic bananas.', category: 'Fruits', status: 'active', vendorId: 'v2' },
];

let orders: Order[] = [
  {
    id: 'o1',
    customerName: 'Alice Smith',
    customerEmail: 'alice@example.com',
    items: [
      { productId: 'p1', productName: 'Organic Red Tomatoes', quantity: 2, price: 3.99 },
      { productId: 'p2', productName: 'Fresh Milk 1L', quantity: 1, price: 2.49 }
    ],
    totalAmount: 10.47,
    status: 'Pending',
    orderDate: '2026-07-09T10:30:00Z',
    vendorId: 'v1'
  },
  {
    id: 'o2',
    customerName: 'Bob Johnson',
    customerEmail: 'bob@example.com',
    items: [
      { productId: 'p3', productName: 'Crisp Lettuce', quantity: 3, price: 1.99 }
    ],
    totalAmount: 5.97,
    status: 'Shipped',
    orderDate: '2026-07-08T15:45:00Z',
    vendorId: 'v1'
  },
  {
    id: 'o3',
    customerName: 'Charlie Brown',
    customerEmail: 'charlie@example.com',
    items: [
      { productId: 'p6', productName: 'Gala Apples 1kg', quantity: 2, price: 3.49 }
    ],
    totalAmount: 6.98,
    status: 'Delivered',
    orderDate: '2026-07-07T12:00:00Z',
    vendorId: 'v2'
  },
  {
    id: 'o4',
    customerName: 'Diana Prince',
    customerEmail: 'diana@example.com',
    items: [
      { productId: 'p4', productName: 'Free-Range Eggs (12pk)', quantity: 2, price: 4.99 },
      { productId: 'p1', productName: 'Organic Red Tomatoes', quantity: 1, price: 3.99 }
    ],
    totalAmount: 13.97,
    status: 'Delivered',
    orderDate: '2026-07-06T09:15:00Z',
    vendorId: 'v1'
  }
];

let vendors: Vendor[] = [
  { id: 'v1', name: 'Fresh Farms Ltd', email: 'vendor@grocy.com', status: 'Active', joinDate: '2026-01-15', totalSales: 12450.50, totalProducts: 5 },
  { id: 'v2', name: 'Organic Delights', email: 'organic@grocy.com', status: 'Active', joinDate: '2026-03-22', totalSales: 8900.20, totalProducts: 2 },
  { id: 'v3', name: 'Sunshine Orchards', email: 'sunshine@example.com', status: 'Pending', joinDate: '2026-07-08', totalSales: 0.00, totalProducts: 0 },
  { id: 'v4', name: 'Bakery Basket', email: 'bakery@example.com', status: 'Suspended', joinDate: '2026-02-10', totalSales: 4320.00, totalProducts: 12 },
];

let auditLogs: AuditLog[] = [
  { id: 'l1', action: 'User Login', user: 'admin@grocy.com', timestamp: '2026-07-10T14:10:00Z', details: 'Successful login from IP 192.168.1.1' },
  { id: 'l2', action: 'Update Product', user: 'vendor@grocy.com', timestamp: '2026-07-10T11:20:00Z', details: 'Updated stock for product ID: p1' },
  { id: 'l3', action: 'Vendor Approval', user: 'admin@grocy.com', timestamp: '2026-07-09T16:30:00Z', details: 'Approved vendor: Organic Delights (v2)' },
];

// Helper to simulate latency
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // Auth API
  async login(email: string, password: string): Promise<User> {
    await delay();
    const cleanEmail = email.toLowerCase().trim();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    console.log("Login attempt:", { 
      email, 
      password, 
      cleanEmail, 
      foundUser: !!user, 
      expectedPass: passwords[cleanEmail], 
      match: passwords[cleanEmail] === password 
    });
    if (!user || passwords[cleanEmail] !== password) {
      throw new Error('Invalid email or password');
    }
    const currentVendor = vendors.find(v => v.email === cleanEmail);
    if (currentVendor && currentVendor.status === 'Suspended') {
      throw new Error('Your account has been suspended. Please contact support.');
    }
    
    // Add log
    mockApi.addAuditLog('User Login', email, `Successful login for user role: ${user.role}`);
    return user;
  },

  async getUser(id: string): Promise<User | null> {
    await delay(100);
    const user = users.find(u => u.id === id);
    return user || null;
  },

  // Vendor Dashboard / Products API
  async getProducts(vendorId: string): Promise<Product[]> {
    await delay();
    return products.filter(p => p.vendorId === vendorId);
  },

  async createProduct(vendorId: string, data: Omit<Product, 'id' | 'vendorId'>): Promise<Product> {
    await delay();
    if (!data.name || data.price <= 0 || data.stock < 0) {
      throw new Error('Invalid product data');
    }
    const newProduct: Product = {
      ...data,
      id: 'p_' + Math.random().toString(36).substr(2, 9),
      vendorId
    };
    products.push(newProduct);
    
    // Update vendor product count
    const vendor = vendors.find(v => v.id === vendorId);
    if (vendor) vendor.totalProducts += 1;

    // Add log
    const user = users.find(u => u.vendorId === vendorId);
    mockApi.addAuditLog('Create Product', user?.email || 'Vendor', `Created product: ${newProduct.name}`);

    return newProduct;
  },

  async updateProduct(vendorId: string, productId: string, data: Partial<Omit<Product, 'id' | 'vendorId'>>): Promise<Product> {
    await delay();
    const index = products.findIndex(p => p.id === productId && p.vendorId === vendorId);
    if (index === -1) throw new Error('Product not found');

    products[index] = { ...products[index], ...data };
    
    // Add log
    const user = users.find(u => u.vendorId === vendorId);
    mockApi.addAuditLog('Update Product', user?.email || 'Vendor', `Updated product: ${products[index].name}`);

    return products[index];
  },

  async deleteProduct(vendorId: string, productId: string): Promise<boolean> {
    await delay();
    const index = products.findIndex(p => p.id === productId && p.vendorId === vendorId);
    if (index === -1) throw new Error('Product not found');
    
    const productName = products[index].name;
    products.splice(index, 1);

    // Update vendor product count
    const vendor = vendors.find(v => v.id === vendorId);
    if (vendor && vendor.totalProducts > 0) vendor.totalProducts -= 1;

    // Add log
    const user = users.find(u => u.vendorId === vendorId);
    mockApi.addAuditLog('Delete Product', user?.email || 'Vendor', `Deleted product: ${productName}`);

    return true;
  },

  // Vendor Orders API
  async getOrders(vendorId: string): Promise<Order[]> {
    await delay();
    return orders.filter(o => o.vendorId === vendorId);
  },

  async updateOrderStatus(vendorId: string, orderId: string, status: Order['status']): Promise<Order> {
    await delay();
    const order = orders.find(o => o.id === orderId && o.vendorId === vendorId);
    if (!order) throw new Error('Order not found');

    const oldStatus = order.status;
    order.status = status;

    // If order was delivered and status is changing to Delivered, add to vendor's sales
    if (status === 'Delivered' && oldStatus !== 'Delivered') {
      const vendor = vendors.find(v => v.id === vendorId);
      if (vendor) vendor.totalSales += order.totalAmount;
    } else if (oldStatus === 'Delivered' && status !== 'Delivered') {
      const vendor = vendors.find(v => v.id === vendorId);
      if (vendor) vendor.totalSales = Math.max(0, vendor.totalSales - order.totalAmount);
    }

    // Add log
    const user = users.find(u => u.vendorId === vendorId);
    mockApi.addAuditLog('Update Order Status', user?.email || 'Vendor', `Updated order #${orderId} status from ${oldStatus} to ${status}`);

    return order;
  },

  // Super Admin: Vendor Management
  async getVendors(): Promise<Vendor[]> {
    await delay();
    return [...vendors];
  },

  async updateVendorStatus(vendorId: string, status: Vendor['status']): Promise<Vendor> {
    await delay();
    const vendor = vendors.find(v => v.id === vendorId);
    if (!vendor) throw new Error('Vendor not found');
    
    const oldStatus = vendor.status;
    vendor.status = status;

    // Sync vendor user suspension status
    const user = users.find(u => u.vendorId === vendorId);
    
    // Add log
    mockApi.addAuditLog('Vendor Status Change', 'admin@grocy.com', `Changed vendor ${vendor.name} status from ${oldStatus} to ${status}`);

    return vendor;
  },

  // Metrics Providers
  async getVendorMetrics(vendorId: string) {
    await delay();
    const vendorProducts = products.filter(p => p.vendorId === vendorId);
    const vendorOrders = orders.filter(o => o.vendorId === vendorId);
    const vendor = vendors.find(v => v.id === vendorId);

    const totalSales = vendor ? vendor.totalSales : vendorOrders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.totalAmount, 0);
    const activeProducts = vendorProducts.filter(p => p.status === 'active').length;
    const pendingOrdersCount = vendorOrders.filter(o => o.status === 'Pending').length;
    
    // Chart data: sales by month (simulated)
    const salesChart = [
      { name: 'Jan', sales: (totalSales * 0.1) },
      { name: 'Feb', sales: (totalSales * 0.15) },
      { name: 'Mar', sales: (totalSales * 0.12) },
      { name: 'Apr', sales: (totalSales * 0.2) },
      { name: 'May', sales: (totalSales * 0.18) },
      { name: 'Jun', sales: (totalSales * 0.25) },
    ];

    // Order status breakdown
    const orderBreakdown = {
      pending: vendorOrders.filter(o => o.status === 'Pending').length,
      shipped: vendorOrders.filter(o => o.status === 'Shipped').length,
      delivered: vendorOrders.filter(o => o.status === 'Delivered').length,
      cancelled: vendorOrders.filter(o => o.status === 'Cancelled').length,
    };

    return {
      totalSales,
      totalOrders: vendorOrders.length,
      activeProducts,
      pendingOrdersCount,
      salesChart,
      orderBreakdown,
    };
  },

  async getAdminMetrics() {
    await delay();
    const activeVendors = vendors.filter(v => v.status === 'Active').length;
    const pendingVendors = vendors.filter(v => v.status === 'Pending').length;
    const totalSystemSales = vendors.reduce((sum, v) => sum + v.totalSales, 0);
    const totalSystemProducts = products.length;

    // Admin charts: monthly signups and platform revenue (10% commission on total sales)
    const platformChart = [
      { name: 'Jan', revenue: (totalSystemSales * 0.1 * 0.08) },
      { name: 'Feb', revenue: (totalSystemSales * 0.1 * 0.12) },
      { name: 'Mar', revenue: (totalSystemSales * 0.1 * 0.15) },
      { name: 'Apr', revenue: (totalSystemSales * 0.1 * 0.18) },
      { name: 'May', revenue: (totalSystemSales * 0.1 * 0.22) },
      { name: 'Jun', revenue: (totalSystemSales * 0.1 * 0.25) },
    ];

    return {
      activeVendors,
      pendingVendors,
      totalSystemSales,
      totalSystemProducts,
      platformRevenue: totalSystemSales * 0.1, // 10% platform fee
      platformChart,
    };
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    await delay();
    return [...auditLogs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  async getAllActiveProducts(): Promise<Product[]> {
    await delay(100);
    return products.filter(p => p.status === "active");
  },

  async createCustomerOrder(
    customerName: string,
    customerEmail: string,
    items: { productId: string; quantity: number }[]
  ): Promise<Order[]> {
    await delay(300);
    const createdOrders: Order[] = [];
    const itemsByVendor: Record<string, { productId: string; quantity: number }[]> = {};

    for (const item of items) {
      const prod = products.find(p => p.id === item.productId);
      if (!prod) throw new Error("Product not found");
      if (prod.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${prod.name}. Only ${prod.stock} units available.`);
      }
      
      // Deduct stock
      prod.stock -= item.quantity;

      if (!itemsByVendor[prod.vendorId]) {
        itemsByVendor[prod.vendorId] = [];
      }
      itemsByVendor[prod.vendorId].push(item);
    }

    for (const [vendorId, vendorItems] of Object.entries(itemsByVendor)) {
      const orderItems = vendorItems.map(item => {
        const prod = products.find(p => p.id === item.productId)!;
        return {
          productId: prod.id,
          productName: prod.name,
          quantity: item.quantity,
          price: prod.price
        };
      });

      const totalAmount = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const newOrder: Order = {
        id: 'o_' + Math.random().toString(36).substr(2, 7).toUpperCase(),
        customerName,
        customerEmail,
        items: orderItems,
        totalAmount,
        status: 'Pending',
        orderDate: new Date().toISOString(),
        vendorId
      };

      orders.unshift(newOrder); // Add to beginning of orders
      createdOrders.push(newOrder);

      // Add log
      mockApi.addAuditLog(
        'New Customer Order', 
        customerEmail, 
        `Placed customer order #${newOrder.id} containing ${orderItems.length} items (Total: $${totalAmount.toFixed(2)})`
      );
    }

    return createdOrders;
  },

  addAuditLog(action: string, user: string, details: string) {
    const newLog: AuditLog = {
      id: 'l_' + Math.random().toString(36).substr(2, 9),
      action,
      user,
      timestamp: new Date().toISOString(),
      details
    };
    auditLogs.unshift(newLog);
  }
};
