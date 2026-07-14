import { Outlet, useLoaderData, useLocation, Link, Form, useFetcher } from "react-router";
import { useState, useEffect } from "react";
import type { Route } from "./+types/dashboard.layout";
import { requireUser } from "../utils/session.server";
import { getTheme } from "../utils/theme.server";
import { mockApi } from "../api/mock";
import { 
  LayoutDashboard, 
  Store, 
  ShoppingBag, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  User as UserIcon,
  ShieldCheck,
  FileText,
  Users,
  Image as ImageIcon,
  Ticket,
  UserCheck,
  Bell,
  Bot,
  Sparkles,
  Send,
  Volume2,
  Package2,
  TrendingUp,
  AlertTriangle
} from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const theme = await getTheme(request);
  
  // Pre-load products, orders, vendors, and customers for AI assistant context
  let products: any[] = [];
  let orders: any[] = [];
  let vendors: any[] = [];
  let customers: any[] = [];
  try {
    if (user.role === 'vendor' && user.vendorId) {
      products = await mockApi.getProducts(user.vendorId);
      orders = await mockApi.getOrders(user.vendorId);
      vendors = await mockApi.getVendors();
    } else {
      products = await mockApi.getAllActiveProducts();
      vendors = await mockApi.getVendors();
      customers = await mockApi.getCustomers();
      // Fetch and combine all orders across vendors for general overview
      for (const v of vendors) {
        const vOrders = await mockApi.getOrders(v.id);
        orders.push(...vOrders);
      }
    }
  } catch (e) {}

  return { user, theme, products, orders, vendors, customers };
}

interface ChatMessage {
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  type: 'order' | 'stock' | 'system';
}

export default function DashboardLayout() {
  const { user, theme, products, orders, vendors = [], customers = [] } = useLoaderData<typeof loader>();
  const location = useLocation();
  const themeFetcher = useFetcher();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [notifs, setNotifs] = useState<NotificationItem[]>([
    { id: '1', title: 'System Status Optimal', desc: 'All marketplace channels operating at sub-10s latency.', time: 'Just now', read: false, type: 'system' },
    { id: '2', title: 'Welcome to Grozy Admin', desc: 'AI business insights ledger and tracking now active.', time: '5m ago', read: false, type: 'system' }
  ]);
  
  // AI Chat Assistant State
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { sender: 'ai', text: `Hello ${user.name}! I am your Grozy AI Business Assistant. How can I help you analyze sales performance, review stock logs, or customize marketplace features today?`, timestamp: new Date() }
  ]);
  
  // Real-Time Order Toast State
  const [liveToast, setLiveToast] = useState<{ id: string; title: string; body: string } | null>(null);

  // Auto-close mobile sidebar on page navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Sync low stock alerts to notifications
  useEffect(() => {
    if (products && products.length > 0) {
      const lowStockItems = products.filter(p => p.stock < (p.lowStockThreshold || 20));
      if (lowStockItems.length > 0) {
        setNotifs(prev => {
          // Avoid duplicate notifications
          const hasStockNotif = prev.some(n => n.type === 'stock');
          if (hasStockNotif) return prev;
          
          return [
            {
              id: 'stock-alert',
              title: 'Low Stock Alert',
              desc: `${lowStockItems.length} items have fallen below their threshold level!`,
              time: 'Just now',
              read: false,
              type: 'stock'
            },
            ...prev
          ];
        });
      }
    }
  }, [products]);

  // Real-Time Order Simulator
  useEffect(() => {
    const triggerSimulatedOrder = async () => {
      try {
        const activeProds = await mockApi.getAllActiveProducts();
        if (activeProds.length === 0) return;
        
        // Pick a random product
        const randomProd = activeProds[Math.floor(Math.random() * activeProds.length)];
        
        // Generate random quantity
        const quantity = Math.floor(Math.random() * 3) + 1;
        
        // Place customer order (which updates mock.ts DB)
        const orderData = await mockApi.createCustomerOrder(
          "Simulated Buyer", 
          "buyer@simulated.com", 
          [{ productId: randomProd.id, quantity }]
        );
        
        if (orderData && orderData.length > 0) {
          const totalSimAmount = orderData.reduce((s, o) => s + o.totalAmount, 0);
          const orderId = orderData[0].id;
          
          // Trigger dynamic toast
          const newToast = {
            id: 't_' + Math.random().toString(),
            title: `🔔 New Simulated Order Received!`,
            body: `Order #${orderId} containing ${quantity}x ${randomProd.name} (Total: ₹${totalSimAmount.toFixed(2)}) has been placed.`
          };
          setLiveToast(newToast);
          
          // Append to notifications
          setNotifs(prev => [
            {
              id: 'n_' + Math.random().toString(),
              title: `New Order Received`,
              desc: `Order #${orderId} placed for ₹${totalSimAmount.toFixed(2)}`,
              time: 'Just now',
              read: false,
              type: 'order'
            },
            ...prev
          ]);
          
          // Clear toast after 6s
          setTimeout(() => {
            setLiveToast(prev => prev?.id === newToast.id ? null : prev);
          }, 6000);
        }
      } catch (err) {
        console.warn("Simulator check failed (normal if stock empty):", err);
      }
    };

    // Trigger every 50 seconds
    const interval = setInterval(triggerSimulatedOrder, 50000);
    return () => clearInterval(interval);
  }, []);

  const activeTheme = themeFetcher.formData?.get("theme") || theme;
  const isDark = activeTheme === "dark";

  // Role based navigation configuration
  const navigationItems = user.role === "super_admin" 
    ? [
        { name: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { name: "Vendors", href: "/dashboard/admin/vendors", icon: Store },
        { name: "Customers", href: "/dashboard/admin/customers", icon: Users },
        { name: "Promo Banners", href: "/dashboard/admin/banners", icon: ImageIcon },
        { name: "Coupon Codes", href: "/dashboard/admin/coupons", icon: Ticket },
        { name: "Admin Roles", href: "/dashboard/admin/roles", icon: UserCheck },
        { name: "Audit & Settings", href: "/dashboard/admin/settings", icon: Settings },
      ]
    : [
        { name: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
        { name: "Product Catalog", href: "/dashboard/vendor/products", icon: ShoppingBag },
        { name: "Inventory Board", href: "/dashboard/vendor/inventory", icon: Package2 },
        { name: "Orders Fulfilment", href: "/dashboard/vendor/orders", icon: FileText },
        { name: "Sales Analytics", href: "/dashboard/vendor/analytics", icon: TrendingUp },
        { name: "Store Profile", href: "/dashboard/vendor/profile", icon: Store },
      ];

  const currentPath = location.pathname;

  const handleSendAiMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: chatInput,
      timestamp: new Date()
    };
    
    setChatHistory(prev => [...prev, userMsg]);
    const prompt = chatInput.toLowerCase();
    setChatInput("");

    // AI Heuristics Response Generator
    setTimeout(() => {
      let aiText = "";
      
      // 1. VENDOR QUESTIONS
      if (prompt.includes("vendor") || prompt.includes("merchant") || prompt.includes("shop")) {
        if (user.role === "vendor") {
          aiText = `You are logged in as a Vendor partner: "${user.name}" (${user.email}). You manage ${products.length} catalog items and have received ${orders.length} orders total. You can manage your parameters inside the Store Profile tab.`;
        } else if (vendors.length === 0) {
          aiText = "There are no merchant vendors registered on the platform at the moment.";
        } else if (prompt.includes("how many") || prompt.includes("count") || prompt.includes("number of")) {
          const active = vendors.filter(v => v.status === "Active").length;
          const pending = vendors.filter(v => v.status === "Pending").length;
          aiText = `There are currently ${vendors.length} registered vendors in the system. Status composition: ${active} Active, ${pending} Pending approval, and ${vendors.length - active - pending} Suspended accounts.`;
        } else if (prompt.includes("active")) {
          const activeList = vendors.filter(v => v.status === "Active");
          aiText = `Active vendor accounts (${activeList.length}): ${activeList.map(v => v.name).join(", ")}.`;
        } else if (prompt.includes("pending") || prompt.includes("approve")) {
          const pendingList = vendors.filter(v => v.status === "Pending");
          if (pendingList.length === 0) {
            aiText = "All merchant registrations have been processed. No vendors are pending approval.";
          } else {
            aiText = `There are ${pendingList.length} vendor registrations awaiting approvals: ${pendingList.map(v => `${v.name} (${v.email})`).join(", ")}. You can activate them under Admin Vendors page.`;
          }
        } else if (prompt.includes("best") || prompt.includes("highest") || prompt.includes("top")) {
          const sorted = [...vendors].sort((a, b) => b.totalSales - a.totalSales);
          const top = sorted[0];
          aiText = `Our highest performing vendor is "${top.name}" with lifetime sales of ₹${top.totalSales.toLocaleString("en-IN")} and ${top.totalProducts} catalog products.`;
        } else {
          // Check specific vendor name
          const matchedVendor = vendors.find(v => prompt.includes(v.name.toLowerCase()) || prompt.includes(v.id.toLowerCase()));
          if (matchedVendor) {
            aiText = `Merchant details for "${matchedVendor.name}":\n- Status: ${matchedVendor.status}\n- Joined: ${matchedVendor.joinDate}\n- Total Sales: ₹${matchedVendor.totalSales.toLocaleString("en-IN")}\n- Active Products: ${matchedVendor.totalProducts}\n- Email: ${matchedVendor.email}`;
          } else {
            aiText = `Currently registered vendors are: ${vendors.map(v => `${v.name} (${v.status})`).join(", ")}. Ask me details of a specific merchant or check top sellers!`;
          }
        }
      } 
      // 2. PRODUCT QUESTIONS
      else if (prompt.includes("product") || prompt.includes("item") || prompt.includes("stock") || prompt.includes("price") || prompt.includes("category") || prompt.includes("tomato") || prompt.includes("milk") || prompt.includes("spinach") || prompt.includes("lettuce") || prompt.includes("apple") || prompt.includes("banana") || prompt.includes("yogurt") || prompt.includes("butter") || prompt.includes("bread") || prompt.includes("rice")) {
        if (products.length === 0) {
          aiText = "The product catalog is currently empty.";
        } else if (prompt.includes("how many") || prompt.includes("count") || prompt.includes("number of")) {
          const active = products.filter(p => p.status === "active").length;
          aiText = `There are ${products.length} products listed. This includes ${active} active live catalog items and ${products.length - active} drafts.`;
        } else if (prompt.includes("low") || prompt.includes("alert")) {
          const lowList = products.filter(p => p.stock < (p.lowStockThreshold || 20));
          if (lowList.length === 0) {
            aiText = "All products have healthy inventory levels above low stock thresholds.";
          } else {
            aiText = `Found ${lowList.length} products with stock below threshold warnings:\n` + lowList.map(p => `- ${p.name}: ${p.stock} left (Threshold: < ${p.lowStockThreshold || 20})`).join("\n");
          }
        } else if (prompt.includes("out of")) {
          const outList = products.filter(p => p.stock === 0);
          if (outList.length === 0) {
            aiText = "Great news! No products are currently completely out of stock.";
          } else {
            aiText = `The following products are completely out of stock:\n` + outList.map(p => `- ${p.name} (Category: ${p.category})`).join("\n");
          }
        } else if (prompt.includes("category")) {
          const categories = ["vegetables", "fruits", "dairy", "bakery", "groceries"];
          const matchedCat = categories.find(cat => prompt.includes(cat));
          if (matchedCat) {
            const items = products.filter(p => p.category.toLowerCase() === matchedCat);
            aiText = `Category "${matchedCat.toUpperCase()}" contains ${items.length} items: ${items.slice(0, 7).map(i => i.name).join(", ")}${items.length > 7 ? " and others" : ""}.`;
          } else {
            const uniqueCats = Array.from(new Set(products.map(p => p.category)));
            aiText = `Available categories: ${uniqueCats.join(", ")}. Specify a category to see its listings (e.g. "show bakery items").`;
          }
        } else if (prompt.includes("expensive") || prompt.includes("highest price") || prompt.includes("most expensive")) {
          const sorted = [...products].sort((a, b) => b.price - a.price);
          const top = sorted[0];
          aiText = `The most expensive catalog item is "${top.name}" priced at ₹${top.price.toFixed(2)} with ${top.stock} units in stock.`;
        } else if (prompt.includes("cheapest") || prompt.includes("lowest price")) {
          const sorted = [...products].sort((a, b) => a.price - b.price);
          const top = sorted[0];
          aiText = `The lowest priced catalog item is "${top.name}" priced at ₹${top.price.toFixed(2)} with ${top.stock} units in stock.`;
        } else {
          // Check specific product name match
          const matchedProd = products.find(p => prompt.includes(p.name.toLowerCase()));
          if (matchedProd) {
            const isLow = matchedProd.stock < (matchedProd.lowStockThreshold || 20);
            aiText = `Product info for "${matchedProd.name}":\n- Price: ₹${matchedProd.price.toFixed(2)}\n- Stock: ${matchedProd.stock} units (${matchedProd.stock === 0 ? "OUT OF STOCK" : isLow ? "LOW STOCK WARNING" : "Healthy"})\n- Category: ${matchedProd.category}\n- Threshold: < ${matchedProd.lowStockThreshold || 20}`;
          } else {
            aiText = `Your database has ${products.length} products. Ask me details of a specific item (e.g., "what is the price of Organic Red Tomatoes?") or check stock levels!`;
          }
        }
      }
      // 3. CUSTOMER QUESTIONS
      else if (prompt.includes("customer") || prompt.includes("buyer") || prompt.includes("user")) {
        if (user.role === "vendor") {
          aiText = "Access to full customer directory matrices is restricted to Super Administrators. You can view shopper names on your Orders fulfillment lists.";
        } else if (customers.length === 0) {
          aiText = "There are no registered customer profiles at the moment.";
        } else if (prompt.includes("how many") || prompt.includes("count") || prompt.includes("number of")) {
          const active = customers.filter(c => c.status === "Active").length;
          aiText = `There are ${customers.length} registered customers. Status: ${active} Active profiles, ${customers.length - active} Blocked users.`;
        } else if (prompt.includes("blocked")) {
          const blocked = customers.filter(c => c.status === "Blocked");
          if (blocked.length === 0) {
            aiText = "No customer accounts are currently blocked.";
          } else {
            aiText = `Blocked customer profiles (${blocked.length}): ${blocked.map(c => `${c.name} (${c.email})`).join(", ")}.`;
          }
        } else if (prompt.includes("best") || prompt.includes("highest spend") || prompt.includes("top")) {
          const sorted = [...customers].sort((a, b) => b.totalSpent - a.totalSpent);
          const top = sorted[0];
          aiText = `Our top shopper is "${top.name}" (${top.email}) who has spent a cumulative total of ₹${top.totalSpent.toLocaleString("en-IN")} across ${top.totalOrders} order checkouts.`;
        } else {
          aiText = `Registered customers: ${customers.slice(0, 5).map(c => c.name).join(", ")}${customers.length > 5 ? " and others" : ""}. Ask me about top spends or blocked users!`;
        }
      }
      // 4. ORDER & SALE QUESTIONS
      else if (prompt.includes("order") || prompt.includes("sale") || prompt.includes("revenue") || prompt.includes("money") || prompt.includes("commission")) {
        if (user.role === "vendor") {
          const pending = orders.filter(o => o.status === "Pending").length;
          const sales = orders.filter(o => o.status === "Delivered").reduce((sum, o) => sum + o.totalAmount, 0);
          aiText = `Storefront Summary:\n- Total Orders: ${orders.length}\n- Pending Shipments: ${pending}\n- Gross Completed Payout: ₹${sales.toLocaleString("en-IN")}\n- Marketplace Fee (10%): ₹${(sales * 0.1).toLocaleString("en-IN")}`;
        } else {
          const totalSales = vendors.reduce((sum, v) => sum + v.totalSales, 0);
          aiText = `Platform Overview:\n- Cumulative Marketplace Gross Sales: ₹${totalSales.toLocaleString("en-IN")}\n- Platform Commission Earnings (10%): ₹${(totalSales * 0.1).toLocaleString("en-IN")}\n- Total Active Vendor Shops: ${vendors.filter(v => v.status === "Active").length}`;
        }
      }
      // 5. CAMPAIGN / COUPON QUESTIONS
      else if (prompt.includes("coupon") || prompt.includes("discount") || prompt.includes("banner")) {
        aiText = "Promo campaign checks: Coupon verification runs dynamically during cart checkout checks. Ensure you manage banners and coupon codes in the Admin sections to drive order conversions.";
      }
      // 6. DEFAULT FALLBACK
      else {
        aiText = `I can answer queries about your marketplace status. Try asking:\n- "How many vendors are registered?"\n- "Which vendor has the highest sales?"\n- "What is the price and stock of Gala Apples?"\n- "Are there any products out of stock?"\n- "Who is our top spending customer?"\n- "Show details of Fresh Farms Ltd"`;
      }

      setChatHistory(prev => [...prev, {
        sender: 'ai',
        text: aiText,
        timestamp: new Date()
      }]);
    }, 850);
  };

  const unreadCount = notifs.filter(n => !n.read).length;

  const markAllNotifsRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-72 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 shrink-0">
        {/* Brand */}
        <div className="h-16 px-6 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-md shadow-sm">
            G
          </div>
          <span className="text-lg font-black tracking-tight text-slate-800 dark:text-white">grozy</span>
          <span className="text-[10px] px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold rounded-full border border-indigo-100 dark:border-indigo-900/40">
            {user.role === "super_admin" ? "Admin" : "Vendor"}
          </span>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 mt-6 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center font-bold">
            {user.role === "super_admin" ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <Store className="w-5 h-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-bold text-slate-800 dark:text-white block truncate">
              {user.name}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 block truncate">
              {user.email}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 overflow-y-auto">
          {navigationItems.map((item) => {
            const isActive = currentPath === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-500"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60">
          <Form method="post" action="/logout">
            <button
              type="submit"
              className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </Form>
        </div>
      </aside>

      {/* 2. MOBILE SIDEBAR OVERLAY */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-45 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
          {/* Menu Panel */}
          <aside className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-850 h-full p-6 z-10 animate-[fadeIn_0.2s_ease-out]">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-md">
                  G
                </div>
                <span className="text-lg font-black tracking-tight text-slate-800 dark:text-white">grozy</span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-655 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 mb-6 p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 rounded-xl">
              <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center font-bold">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 dark:text-white block truncate">{user.name}</span>
                <span className="text-[10px] text-slate-400 truncate block">{user.email}</span>
              </div>
            </div>

            <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
              {navigationItems.map((item) => {
                const isActive = currentPath === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-auto">
              <Form method="post" action="/logout">
                <button
                  type="submit"
                  className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-200 cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </Form>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between px-6 sticky top-0 z-30 transition-colors duration-300">
          <div className="flex items-center gap-4">
            {/* Hamburger menu for mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-md sm:text-lg font-bold tracking-tight text-slate-800 dark:text-white">
              {currentPath.includes("/admin/vendors") 
                ? "Vendor Management" 
                : currentPath.includes("/admin/customers")
                  ? "Customer Accounts"
                  : currentPath.includes("/admin/banners")
                    ? "Store Banners"
                    : currentPath.includes("/admin/coupons")
                      ? "Coupon Code Campaigns"
                      : currentPath.includes("/admin/roles")
                        ? "Role matrix settings"
                        : currentPath.includes("/admin/settings") 
                          ? "Audit Logs & Settings" 
                          : currentPath.includes("/vendor/products") 
                            ? "Product Catalog" 
                            : currentPath.includes("/vendor/inventory") 
                              ? "Inventory Stock board" 
                              : currentPath.includes("/vendor/orders") 
                                ? "Orders Fulfillment Queue" 
                                : currentPath.includes("/vendor/analytics") 
                                  ? "Sales Analytics" 
                                  : currentPath.includes("/vendor/profile") 
                                    ? "Store Profile Settings" 
                                    : "Dashboard Overview"}
            </h2>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {/* Notification Center */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer relative"
                title="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2.5 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden py-1">
                  <div className="flex justify-between items-center px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={markAllNotifsRead} className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifs.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No new notifications</div>
                    ) : (
                      notifs.map(notif => (
                        <div 
                          key={notif.id} 
                          className={`p-3.5 border-b border-slate-50 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex gap-2.5 ${!notif.read ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''}`}
                        >
                          <div className={`p-1.5 rounded-lg shrink-0 h-fit ${notif.type === 'order' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500' : notif.type === 'stock' ? 'bg-red-50 dark:bg-red-950/40 text-red-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                            {notif.type === 'order' ? <ShoppingBag className="w-3.5 h-3.5" /> : notif.type === 'stock' ? <AlertTriangle className="w-3.5 h-3.5" /> : <Settings className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 leading-tight">{notif.title}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{notif.desc}</p>
                            <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block">{notif.time}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle Fetcher Form */}
            <themeFetcher.Form method="post" action="/action/set-theme">
              <input type="hidden" name="theme" value={isDark ? "light" : "dark"} />
              <button
                type="submit"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer"
                title={isDark ? "Activate Light Mode" : "Activate Dark Mode"}
              >
                {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
              </button>
            </themeFetcher.Form>

            {/* Quick avatar link */}
            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                {user.name.substring(0, 2)}
              </div>
              <span className="hidden sm:inline text-xs font-bold text-slate-700 dark:text-slate-300">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        {/* Live Simulator Toast */}
        {liveToast && (
          <div className="fixed top-20 right-6 z-55 w-80 bg-emerald-600 dark:bg-emerald-700 text-white p-4 rounded-2xl shadow-2xl flex gap-3 animate-[slideIn_0.3s_ease-out] border border-emerald-500">
            <Volume2 className="w-5 h-5 shrink-0 animate-bounce" />
            <div>
              <h4 className="text-xs font-black tracking-wide">{liveToast.title}</h4>
              <p className="text-[11px] font-semibold text-emerald-100 mt-1 leading-normal">{liveToast.body}</p>
            </div>
            <button onClick={() => setLiveToast(null)} className="absolute top-2 right-2 text-emerald-200 hover:text-white p-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Content Container */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto fade-in">
            <Outlet context={{ user }} />
          </div>
        </main>
      </div>

      {/* 4. AI FLOATING ASSISTANT BUBBLE */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsAiOpen(true)}
          className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title="Open AI Business Assistant"
        >
          <Bot className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-violet-400 text-[10px] font-black rounded-full flex items-center justify-center text-white border border-white dark:border-slate-900 animate-pulse">
            AI
          </span>
        </button>
      </div>

      {/* 5. AI ASSISTANT DRAWER PANEL */}
      {isAiOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsAiOpen(false)}
          />
          {/* Drawer Panel */}
          <aside className="relative flex flex-col w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 h-full shadow-2xl z-10 animate-[fadeIn_0.2s_ease-out]">
            {/* Header */}
            <div className="h-16 px-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white leading-none">AI Business Assistant</h3>
                  <span className="text-[10px] font-semibold text-slate-400 mt-1 block">Powered by grozy local LLM context</span>
                </div>
              </div>
              <button
                onClick={() => setIsAiOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-655 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages Log */}
            <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4 bg-slate-50/50 dark:bg-slate-950/20">
              {chatHistory.map((msg, index) => (
                <div key={index} className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs uppercase ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'}`}>
                    {msg.sender === 'user' ? user.name.substring(0, 1) : <Bot className="w-4.5 h-4.5" />}
                  </div>
                  <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-800 rounded-tl-none'}`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span className={`text-[8px] font-semibold mt-1.5 block text-right ${msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Prompts Suggestions Helper */}
            <div className="px-6 py-2.5 bg-slate-50 border-t border-b border-slate-100 dark:bg-slate-800 dark:border-slate-800 flex gap-2 overflow-x-auto">
              <button onClick={() => setChatInput("Show low stock items")} className="text-[10px] bg-white border border-slate-200 rounded-full px-3 py-1 font-bold text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap">
                🔍 Check Low Stock
              </button>
              <button onClick={() => setChatInput("What is my best selling product?")} className="text-[10px] bg-white border border-slate-200 rounded-full px-3 py-1 font-bold text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap">
                📈 Best Seller Report
              </button>
              <button onClick={() => setChatInput("Any pending orders?")} className="text-[10px] bg-white border border-slate-200 rounded-full px-3 py-1 font-bold text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap">
                🚚 Pending queue count
              </button>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendAiMessage} className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask assistant about inventory, sales..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button type="submit" className="w-10 h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Add Custom styles for simulation keyframe animation */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideIn {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}} />
    </div>
  );
}
