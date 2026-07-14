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
  image?: string;
  status: 'active' | 'draft';
  vendorId: string;
  lowStockThreshold?: number;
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
  deliveryPartner?: string;
  trackingId?: string;
  discountApplied?: number;
  couponCode?: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  status: 'Pending' | 'Active' | 'Suspended';
  joinDate: string;
  totalSales: number;
  totalProducts: number;
  description?: string;
  phone?: string;
  address?: string;
  hours?: string;
  radius?: number;
  fee?: number;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Blocked';
  joinDate: string;
  totalSpent: number;
  totalOrders: number;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  minOrderValue: number;
  status: 'Active' | 'Expired';
}

export interface Banner {
  id: string;
  title: string;
  desc: string;
  discount: string;
  color: string;
  status: 'Active' | 'Inactive';
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  status: 'Active' | 'Busy';
}

// Category-based fallback image map for dynamically created products
const categoryImages: Record<string, string> = {
  'Vegetables': 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=400&h=300&fit=crop&q=80',
  'Fruits': 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop&q=80',
  'Dairy': 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&h=300&fit=crop&q=80',
  'Bakery': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop&q=80',
  'Groceries': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop&q=80',
};

export function getCategoryImage(category: string): string {
  return categoryImages[category] || categoryImages['Groceries'];
}

// In-memory mock database state
let users: User[] = [
  { id: '1', email: 'admin@grozy.com', name: 'Jane Doe', role: 'super_admin' },
  { id: '2', email: 'vendor@grozy.com', name: 'Fresh Farms Ltd', role: 'vendor', vendorId: 'v1' },
  { id: '3', email: 'organic@grozy.com', name: 'Organic Delights', role: 'vendor', vendorId: 'v2' },
];

let passwords: Record<string, string> = {
  'admin@grozy.com': 'password',
  'vendor@grozy.com': 'password',
  'organic@grozy.com': 'password',
};

let products: Product[] = [
  // ── VEGETABLES (12 products) ──
  { id: 'p1', name: 'Organic Red Tomatoes', price: 40, stock: 150, description: 'Fresh organic red tomatoes sourced locally.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadce55?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p3', name: 'Crisp Lettuce', price: 35, stock: 200, description: 'Green leafy lettuce, washed and packed.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p8', name: 'Fresh Broccoli 500g', price: 55, stock: 110, description: 'Organic broccoli florets, rich in vitamins.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p9', name: 'Baby Spinach 250g', price: 30, stock: 180, description: 'Tender baby spinach leaves, triple washed.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p10', name: 'Red Bell Peppers', price: 60, stock: 95, description: 'Sweet crunchy red bell peppers, farm fresh.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p11', name: 'Green Capsicum 500g', price: 35, stock: 140, description: 'Firm green capsicum ideal for stir-fry.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1518736114810-3f3bedfec66a?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p12', name: 'Fresh Carrots 1kg', price: 45, stock: 170, description: 'Crunchy orange carrots, great for juicing.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p13', name: 'Cauliflower Head', price: 42, stock: 85, description: 'Fresh white cauliflower, tightly packed florets.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1568702846914-96b305d2ead1?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p14', name: 'Organic Potatoes 2kg', price: 65, stock: 220, description: 'Farm-fresh organic potatoes, versatile use.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1518977676601-b53f82ber40?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p15', name: 'Red Onions 1kg', price: 38, stock: 300, description: 'Medium-sized red onions, kitchen essential.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p16', name: 'Fresh Cucumber 500g', price: 25, stock: 160, description: 'Cool crisp cucumbers, perfect for salads.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p17', name: 'Sweet Corn Pack (4)', price: 70, stock: 75, description: 'Fresh sweet corn cobs, ready to boil or grill.', category: 'Vegetables', image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },

  // ── FRUITS (12 products) ──
  { id: 'p5', name: 'Organic Avocados', price: 150, stock: 60, description: 'Pack of 3 organic ripe avocados.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p6', name: 'Gala Apples 1kg', price: 80, stock: 120, description: 'Sweet and crunchy Gala apples.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p7', name: 'Organic Bananas 1kg', price: 45, stock: 90, description: 'Imported fresh organic bananas.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p18', name: 'Alphonso Mangoes 1kg', price: 250, stock: 40, description: 'Premium Ratnagiri Alphonso mangoes, seasonal.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p19', name: 'Fresh Strawberries 250g', price: 90, stock: 55, description: 'Juicy red strawberries from Mahabaleshwar.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p20', name: 'Blueberries 125g', price: 180, stock: 35, description: 'Antioxidant-rich premium blueberries.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p21', name: 'Watermelon (Whole)', price: 60, stock: 30, description: 'Large seedless watermelon, super refreshing.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p22', name: 'Kiwi Fruit (Pack of 3)', price: 95, stock: 70, description: 'Tangy imported kiwi fruits, vitamin C packed.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1585059895524-72f7a74b18d4?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p23', name: 'Pomegranate 500g', price: 85, stock: 80, description: 'Ruby-red pomegranate with juicy arils.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p24', name: 'Sweet Oranges 1kg', price: 70, stock: 130, description: 'Nagpur sweet oranges, hand-picked.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p25', name: 'Red Grapes 500g', price: 65, stock: 100, description: 'Sweet seedless red grapes, freshly harvested.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p26', name: 'Fresh Papaya', price: 50, stock: 45, description: 'Ripe yellow papaya, naturally sweet.', category: 'Fruits', image: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },

  // ── DAIRY (11 products) ──
  { id: 'p2', name: 'Fresh Milk 1L', price: 55, stock: 80, description: 'Whole pasteurized farm-fresh milk.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p4', name: 'Free-Range Eggs (12pk)', price: 120, stock: 45, description: 'Grade A farm free-range brown eggs.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p27', name: 'Greek Yogurt 400g', price: 85, stock: 90, description: 'Thick creamy Greek yogurt, high protein.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p28', name: 'Cheddar Cheese Block 200g', price: 175, stock: 50, description: 'Aged sharp cheddar cheese, imported.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p29', name: 'Salted Butter 500g', price: 240, stock: 65, description: 'Creamy salted butter, perfect for cooking.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p30', name: 'Fresh Paneer 200g', price: 80, stock: 110, description: 'Soft homestyle paneer, made from full cream.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p31', name: 'Mozzarella Cheese 200g', price: 160, stock: 55, description: 'Stretchy mozzarella, perfect for pizzas.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p32', name: 'Double Cream 250ml', price: 95, stock: 40, description: 'Rich double cream for desserts and sauces.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1559598467-f8b76c8155d0?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p33', name: 'Flavoured Lassi 200ml (6pk)', price: 130, stock: 75, description: 'Mango and rose flavoured traditional lassi.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1626201850169-a033e0acad9a?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p34', name: 'Toned Milk 500ml', price: 28, stock: 200, description: 'Low-fat toned milk, calcium fortified.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p35', name: 'Amul Ghee 500ml', price: 310, stock: 85, description: 'Pure cow ghee, aromatic and golden.', category: 'Dairy', image: 'https://images.unsplash.com/photo-1600398089685-ac69931a8516?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },

  // ── BAKERY (10 products) ──
  { id: 'p36', name: 'Whole Wheat Bread', price: 45, stock: 120, description: 'Soft whole wheat sliced bread, freshly baked.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p37', name: 'Butter Croissants (4pk)', price: 120, stock: 50, description: 'Flaky buttery croissants, French style.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038024a?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p38', name: 'Chocolate Muffins (6pk)', price: 150, stock: 60, description: 'Rich double-chocolate muffins with chips.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p39', name: 'Multigrain Baguette', price: 55, stock: 80, description: 'Crusty multigrain baguette, artisan baked.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1549931319-a545753467c8?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p40', name: 'Cinnamon Rolls (3pk)', price: 110, stock: 45, description: 'Gooey cinnamon rolls with cream cheese icing.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1609127344449-62a194774fe3?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p41', name: 'Garlic Bread Loaf', price: 65, stock: 90, description: 'Cheesy garlic bread, ready to heat and eat.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p42', name: 'Pav Buns (8pk)', price: 35, stock: 150, description: 'Soft pillowy pav buns for pav bhaji.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p43', name: 'Sourdough Loaf', price: 95, stock: 35, description: 'Tangy artisan sourdough, slow fermented.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p44', name: 'Blueberry Scones (4pk)', price: 130, stock: 40, description: 'Buttery scones loaded with blueberries.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1558303272-stoic-scone?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p45', name: 'Banana Walnut Cake', price: 180, stock: 25, description: 'Moist banana cake with crunchy walnuts.', category: 'Bakery', image: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },

  // ── GROCERIES (10 products) ──
  { id: 'p46', name: 'Basmati Rice 5kg', price: 380, stock: 100, description: 'Long-grain aged basmati rice, aromatic.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p47', name: 'Extra Virgin Olive Oil 500ml', price: 450, stock: 55, description: 'Cold-pressed Italian extra virgin olive oil.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p48', name: 'Organic Honey 350g', price: 295, stock: 65, description: 'Raw unprocessed wildflower honey.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p49', name: 'Peanut Butter 400g', price: 220, stock: 80, description: 'Crunchy natural peanut butter, no added sugar.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p50', name: 'Rolled Oats 1kg', price: 165, stock: 110, description: 'Whole grain rolled oats, heart-healthy.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1614961233913-a5113e3d7b5a?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p51', name: 'Dark Chocolate Bar 70%', price: 135, stock: 70, description: 'Premium Belgian dark chocolate, 70% cacao.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p52', name: 'Toor Dal 1kg', price: 140, stock: 200, description: 'Premium split pigeon peas, daily essential.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1613758947307-f3b8f5d80711?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p53', name: 'Pasta Penne 500g', price: 85, stock: 130, description: 'Durum wheat penne pasta, Italian import.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
  { id: 'p54', name: 'Green Tea (25 bags)', price: 120, stock: 95, description: 'Japanese sencha green tea, antioxidant rich.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v1' },
  { id: 'p55', name: 'Mixed Dry Fruits 500g', price: 520, stock: 45, description: 'Premium mix of almonds, cashews, raisins & walnuts.', category: 'Groceries', image: 'https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=400&h=300&fit=crop&q=80', status: 'active', vendorId: 'v2' },
];

let orders: Order[] = [
  {
    id: 'o1',
    customerName: 'Alice Smith',
    customerEmail: 'alice@example.com',
    items: [
      { productId: 'p1', productName: 'Organic Red Tomatoes', quantity: 2, price: 40 },
      { productId: 'p2', productName: 'Fresh Milk 1L', quantity: 1, price: 55 }
    ],
    totalAmount: 135,
    status: 'Pending',
    orderDate: '2026-07-09T10:30:00Z',
    vendorId: 'v1'
  },
  {
    id: 'o2',
    customerName: 'Bob Johnson',
    customerEmail: 'bob@example.com',
    items: [
      { productId: 'p3', productName: 'Crisp Lettuce', quantity: 3, price: 35 }
    ],
    totalAmount: 105,
    status: 'Shipped',
    orderDate: '2026-07-08T15:45:00Z',
    vendorId: 'v1'
  },
  {
    id: 'o3',
    customerName: 'Charlie Brown',
    customerEmail: 'charlie@example.com',
    items: [
      { productId: 'p6', productName: 'Gala Apples 1kg', quantity: 2, price: 80 }
    ],
    totalAmount: 160,
    status: 'Delivered',
    orderDate: '2026-07-07T12:00:00Z',
    vendorId: 'v2'
  },
  {
    id: 'o4',
    customerName: 'Diana Prince',
    customerEmail: 'diana@example.com',
    items: [
      { productId: 'p4', productName: 'Free-Range Eggs (12pk)', quantity: 2, price: 120 },
      { productId: 'p1', productName: 'Organic Red Tomatoes', quantity: 1, price: 40 }
    ],
    totalAmount: 280,
    status: 'Delivered',
    orderDate: '2026-07-06T09:15:00Z',
    vendorId: 'v1'
  }
];

let vendors: Vendor[] = [
  { id: 'v1', name: 'Fresh Farms Ltd', email: 'vendor@grozy.com', status: 'Active', joinDate: '2026-01-15', totalSales: 1045000, totalProducts: 28 },
  { id: 'v2', name: 'Organic Delights', email: 'organic@grozy.com', status: 'Active', joinDate: '2026-03-22', totalSales: 745000, totalProducts: 27 },
  { id: 'v3', name: 'Sunshine Orchards', email: 'sunshine@example.com', status: 'Pending', joinDate: '2026-07-08', totalSales: 0, totalProducts: 0 },
  { id: 'v4', name: 'Bakery Basket', email: 'bakery@example.com', status: 'Suspended', joinDate: '2026-02-10', totalSales: 362000, totalProducts: 12 },
];

let auditLogs: AuditLog[] = [
  { id: 'l1', action: 'User Login', user: 'admin@grozy.com', timestamp: '2026-07-10T14:10:00Z', details: 'Successful login from IP 192.168.1.1' },
  { id: 'l2', action: 'Update Product', user: 'vendor@grozy.com', timestamp: '2026-07-10T11:20:00Z', details: 'Updated stock for product ID: p1' },
  { id: 'l3', action: 'Vendor Approval', user: 'admin@grozy.com', timestamp: '2026-07-09T16:30:00Z', details: 'Approved vendor: Organic Delights (v2)' },
];

// Extend mock database states
let customers: Customer[] = [
  { id: 'c1', name: 'Alice Smith', email: 'alice@example.com', status: 'Active', joinDate: '2026-06-10', totalSpent: 4500, totalOrders: 5 },
  { id: 'c2', name: 'Bob Johnson', email: 'bob@example.com', status: 'Active', joinDate: '2026-06-18', totalSpent: 3200, totalOrders: 3 },
  { id: 'c3', name: 'Charlie Brown', email: 'charlie@example.com', status: 'Active', joinDate: '2026-07-01', totalSpent: 1200, totalOrders: 1 },
  { id: 'c4', name: 'Diana Prince', email: 'diana@example.com', status: 'Active', joinDate: '2026-07-04', totalSpent: 850, totalOrders: 2 },
  { id: 'c5', name: 'Eve Adams', email: 'eve@example.com', status: 'Blocked', joinDate: '2026-05-20', totalSpent: 9800, totalOrders: 12 },
];

let coupons: Coupon[] = [
  { id: 'cp1', code: 'GROZYNEW', discountPercent: 20, minOrderValue: 99, status: 'Active' },
  { id: 'cp2', code: 'SUPER50', discountPercent: 50, minOrderValue: 499, status: 'Active' },
  { id: 'cp3', code: 'FRESH15', discountPercent: 15, minOrderValue: 0, status: 'Active' },
  { id: 'cp4', code: 'EXPIRED10', discountPercent: 10, minOrderValue: 100, status: 'Expired' },
];

let banners: Banner[] = [
  { id: 'b1', title: 'FREE DELIVERY on your first 3 orders!', desc: 'Use code GROZYNEW | Valid on orders above ₹99', discount: '100% OFF', color: 'from-orange-500 to-amber-500', status: 'Active' },
  { id: 'b2', title: 'Fresh Vegetables straight from Farm', desc: 'Up to 40% OFF | Handpicked organic vegetables', discount: '40% OFF', color: 'from-emerald-500 to-teal-500', status: 'Active' },
  { id: 'b3', title: 'Instant Delivery in 10 Minutes!', desc: 'Powered by Zepto-like super-fast merchant network', discount: '10 MINS', color: 'from-purple-600 to-indigo-500', status: 'Active' }
];

let deliveryPartners: DeliveryPartner[] = [
  { id: 'dp1', name: 'FastCourier (Ramesh)', phone: '+91 98765 43210', status: 'Active' },
  { id: 'dp2', name: 'SwiftRider (Amit)', phone: '+91 98765 43211', status: 'Active' },
  { id: 'dp3', name: 'CityDrop (Suresh)', phone: '+91 98765 43212', status: 'Busy' },
  { id: 'dp4', name: 'Local Rider (Rajesh)', phone: '+91 98765 43213', status: 'Active' },
];

let rolesPermissions: Record<string, string[]> = {
  super_admin: ['view_vendors', 'manage_vendors', 'view_customers', 'manage_customers', 'manage_banners', 'manage_coupons', 'view_audit_logs', 'manage_roles'],
  vendor: ['view_products', 'manage_products', 'view_orders', 'manage_orders', 'view_analytics', 'manage_profile'],
};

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
      image: data.image || getCategoryImage(data.category),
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
    mockApi.addAuditLog('Vendor Status Change', 'admin@grozy.com', `Changed vendor ${vendor.name} status from ${oldStatus} to ${status}`);

    return vendor;
  },

  async updateVendorProfile(vendorId: string, data: Partial<Vendor>): Promise<Vendor> {
    await delay();
    const vendor = vendors.find(v => v.id === vendorId);
    if (!vendor) throw new Error("Vendor not found");
    
    Object.assign(vendor, data);
    
    mockApi.addAuditLog(
      'Update Store Profile',
      vendor.email,
      `Updated store profile variables`
    );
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
    items: { productId: string; quantity: number }[],
    couponCode?: string
  ): Promise<Order[]> {
    await delay(300);
    
    // Check if customer is blocked
    const customer = customers.find(c => c.email.toLowerCase() === customerEmail.toLowerCase());
    if (customer && customer.status === 'Blocked') {
      throw new Error("Your account has been suspended from making orders.");
    }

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

    // Verify coupon if any
    let discountPercent = 0;
    if (couponCode) {
      const coupon = coupons.find(cp => cp.code.toUpperCase() === couponCode.toUpperCase() && cp.status === 'Active');
      if (coupon) {
        discountPercent = coupon.discountPercent;
      }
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

      const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const discountApplied = subtotal * (discountPercent / 100);
      const totalAmount = subtotal - discountApplied;
      
      const newOrder: Order = {
        id: 'o_' + Math.random().toString(36).substr(2, 7).toUpperCase(),
        customerName,
        customerEmail,
        items: orderItems,
        totalAmount,
        status: 'Pending',
        orderDate: new Date().toISOString(),
        vendorId,
        discountApplied,
        couponCode: discountApplied > 0 ? couponCode : undefined
      };

      orders.unshift(newOrder); // Add to beginning of orders
      createdOrders.push(newOrder);

      // Create or update customer stats
      if (customer) {
        customer.totalSpent += totalAmount;
        customer.totalOrders += 1;
      } else {
        const newCust: Customer = {
          id: 'c_' + Math.random().toString(36).substr(2, 9),
          name: customerName,
          email: customerEmail,
          status: 'Active',
          joinDate: new Date().toISOString().split('T')[0],
          totalSpent: totalAmount,
          totalOrders: 1
        };
        customers.push(newCust);
      }

      // Add log
      mockApi.addAuditLog(
        'New Customer Order', 
        customerEmail, 
        `Placed customer order #${newOrder.id} containing ${orderItems.length} items (Total: ₹${totalAmount.toFixed(2)}) ${couponCode ? `with coupon ${couponCode} (${discountPercent}% off)` : ''}`
      );
    }

    return createdOrders;
  },

  // 1. Customer Management APIs
  async getCustomers(): Promise<Customer[]> {
    await delay();
    return [...customers];
  },

  async toggleCustomerStatus(customerId: string): Promise<Customer> {
    await delay();
    const customer = customers.find(c => c.id === customerId);
    if (!customer) throw new Error("Customer not found");
    customer.status = customer.status === 'Active' ? 'Blocked' : 'Active';
    
    mockApi.addAuditLog(
      'Toggle Customer Status',
      'admin@grozy.com',
      `Changed customer ${customer.name} status to ${customer.status}`
    );
    return customer;
  },

  // 2. Coupon Management APIs
  async getCoupons(): Promise<Coupon[]> {
    await delay();
    return [...coupons];
  },

  async createCoupon(data: Omit<Coupon, 'id'>): Promise<Coupon> {
    await delay();
    if (!data.code || data.discountPercent <= 0) {
      throw new Error("Invalid coupon data");
    }
    const newCoupon: Coupon = {
      ...data,
      id: 'cp_' + Math.random().toString(36).substr(2, 9),
      code: data.code.toUpperCase().trim()
    };
    coupons.push(newCoupon);
    
    mockApi.addAuditLog(
      'Create Coupon',
      'admin@grozy.com',
      `Created coupon code: ${newCoupon.code} (${newCoupon.discountPercent}%)`
    );
    return newCoupon;
  },

  async deleteCoupon(couponId: string): Promise<boolean> {
    await delay();
    const idx = coupons.findIndex(c => c.id === couponId);
    if (idx === -1) throw new Error("Coupon not found");
    const code = coupons[idx].code;
    coupons.splice(idx, 1);
    
    mockApi.addAuditLog(
      'Delete Coupon',
      'admin@grozy.com',
      `Deleted coupon code: ${code}`
    );
    return true;
  },

  // 3. Banner Management APIs
  async getBanners(): Promise<Banner[]> {
    await delay();
    return [...banners];
  },

  async createBanner(data: Omit<Banner, 'id'>): Promise<Banner> {
    await delay();
    const newBanner: Banner = {
      ...data,
      id: 'b_' + Math.random().toString(36).substr(2, 9),
    };
    banners.push(newBanner);
    
    mockApi.addAuditLog(
      'Create Banner',
      'admin@grozy.com',
      `Created advertising banner: "${newBanner.title}"`
    );
    return newBanner;
  },

  async deleteBanner(bannerId: string): Promise<boolean> {
    await delay();
    const idx = banners.findIndex(b => b.id === bannerId);
    if (idx === -1) throw new Error("Banner not found");
    const title = banners[idx].title;
    banners.splice(idx, 1);
    
    mockApi.addAuditLog(
      'Delete Banner',
      'admin@grozy.com',
      `Deleted banner: "${title}"`
    );
    return true;
  },

  async updateBanners(updated: Banner[]): Promise<Banner[]> {
    await delay();
    banners = [...updated];
    return banners;
  },

  // 4. Delivery Partner & Assignment
  async getDeliveryPartners(): Promise<DeliveryPartner[]> {
    await delay();
    return [...deliveryPartners];
  },

  async addOrderDeliveryInfo(orderId: string, partner: string, trackingId: string): Promise<Order> {
    await delay();
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error("Order not found");
    order.deliveryPartner = partner;
    order.trackingId = trackingId;
    
    mockApi.addAuditLog(
      'Assign Delivery Partner',
      'Vendor',
      `Assigned ${partner} (Tracking: ${trackingId}) to order #${orderId}`
    );
    return order;
  },

  // 5. Role Matrix APIs
  async getRolesPermissions() {
    await delay();
    return rolesPermissions;
  },

  async updateRolePermissions(role: string, permissions: string[]) {
    await delay();
    rolesPermissions[role] = permissions;
    
    mockApi.addAuditLog(
      'Update Role Permissions',
      'admin@grozy.com',
      `Updated permissions for role: ${role}`
    );
    return rolesPermissions;
  },

  // 6. Analytics APIs
  async getBestSellingProducts(vendorId?: string) {
    await delay();
    const targetProducts = vendorId ? products.filter(p => p.vendorId === vendorId) : products;
    const performance = targetProducts.map(p => {
      // Find orders with this item
      const itemOrders = orders.filter(o => o.status === 'Delivered' && (!vendorId || o.vendorId === vendorId));
      let unitsSold = 0;
      let revenue = 0;
      itemOrders.forEach(o => {
        const item = o.items.find(i => i.productId === p.id);
        if (item) {
          unitsSold += item.quantity;
          revenue += item.quantity * item.price;
        }
      });
      return {
        ...p,
        unitsSold,
        revenue
      };
    });
    return performance.sort((a, b) => b.unitsSold - a.unitsSold);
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
