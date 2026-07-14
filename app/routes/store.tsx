import { useLoaderData, useFetcher, Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/store";
import { mockApi, type Product, getCategoryImage } from "../api/mock";
import { useState, useEffect, useMemo } from "react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { 
  Search, 
  ShoppingBag, 
  MapPin, 
  ArrowRight, 
  ChevronRight, 
  Plus, 
  Minus, 
  X, 
  Clock, 
  Smile, 
  Truck, 
  PackageCheck,
  CheckCircle2,
  HelpCircle,
  LogIn
} from "lucide-react";

export function meta() {
  return [
    { title: "grozy | Instant Grocery Delivery (10 Min)" },
    { name: "description", content: "Fresh groceries delivered to your doorstep in minutes. Experience Zepto & Swiggy speed!" },
  ];
}

export async function loader() {
  const products = await mockApi.getAllActiveProducts();
  const banners = await mockApi.getBanners();
  const coupons = await mockApi.getCoupons();
  return { products, banners, coupons };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const customerName = formData.get("name")?.toString() || "Guest Customer";
  const customerEmail = formData.get("email")?.toString() || "guest@example.com";
  const cartJson = formData.get("cart")?.toString();
  const couponCode = formData.get("couponCode")?.toString();

  if (!cartJson) {
    return { error: "Cart is empty" };
  }

  try {
    const cartItems = JSON.parse(cartJson) as { productId: string; quantity: number }[];
    const createdOrders = await mockApi.createCustomerOrder(customerName, customerEmail, cartItems, couponCode);
    return { success: true, orders: createdOrders };
  } catch (error: any) {
    return { error: error.message || "Failed to place order" };
  }
}

export default function Storefront() {
  const initialData = useLoaderData<typeof loader>();
  const checkoutFetcher = useFetcher();

  // 1. TanStack Query for products
  const { data: products } = useQuery({
    queryKey: ["storefrontProducts"],
    queryFn: () => mockApi.getAllActiveProducts(),
    initialData: initialData.products,
  });

  const { data: banners } = useQuery({
    queryKey: ["storefrontBanners"],
    queryFn: () => mockApi.getBanners(),
    initialData: initialData.banners,
  });

  const { data: coupons } = useQuery({
    queryKey: ["storefrontCoupons"],
    queryFn: () => mockApi.getCoupons(),
    initialData: initialData.coupons,
  });

  // Client State
  const [cart, setCart] = useState<Record<string, number>>({});

  const cartTotalItems = useMemo(() => {
    return Object.values(cart).reduce((sum, q) => sum + q, 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      const p = products.find(prod => prod.id === id);
      return sum + (p ? p.price * qty : 0);
    }, 0);
  }, [cart, products]);

  const cartItemsArray = useMemo(() => {
    return Object.entries(cart).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  }, [cart]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [trackingOrders, setTrackingOrders] = useState<any[]>([]);
  const [trackingStep, setTrackingStep] = useState(0);

  // Customer checkout form info
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState("");

  const [activeBanner, setActiveBanner] = useState(0);

  // Banner carousel cycle
  useEffect(() => {
    if (banners && banners.length > 0) {
      const timer = setInterval(() => {
        setActiveBanner(prev => (prev + 1) % banners.length);
      }, 4500);
      return () => clearInterval(timer);
    }
  }, [banners?.length]);

  // Handle checkout completion
  useEffect(() => {
    if (checkoutFetcher.state === "idle" && checkoutFetcher.data) {
      const data = checkoutFetcher.data as any;
      if (data.success && data.orders) {
        setTrackingOrders(data.orders);
        setCart({});
        setAppliedCoupon(null);
        setCouponInput("");
        setIsCartOpen(false);
        setShowTracking(true);
        setTrackingStep(1); // Set to "Order Confirmed"
      }
    }
  }, [checkoutFetcher.state, checkoutFetcher.data]);

  const handleApplyCoupon = () => {
    setCouponError("");
    const cleanCode = couponInput.trim().toUpperCase();
    if (!cleanCode) return;
    
    const coupon = coupons.find((c: any) => c.code === cleanCode && c.status === 'Active');
    if (!coupon) {
      setCouponError("Invalid or expired coupon code");
      setAppliedCoupon(null);
      return;
    }
    
    if (cartSubtotal < coupon.minOrderValue) {
      setCouponError(`Min order value for this coupon is ₹${coupon.minOrderValue}`);
      setAppliedCoupon(null);
      return;
    }
    
    setAppliedCoupon(coupon);
  };
  
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  };

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return cartSubtotal * (appliedCoupon.discountPercent / 100);
  }, [appliedCoupon, cartSubtotal]);

  // Order Tracking Simulation
  useEffect(() => {
    if (showTracking && trackingStep < 4) {
      const timer = setTimeout(() => {
        setTrackingStep(prev => prev + 1);
      }, 4000); // 4 seconds per delivery stage
      return () => clearTimeout(timer);
    }
  }, [showTracking, trackingStep]);

  // Cart operations
  const addToCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const updated = { ...prev };
      if (!updated[productId]) return prev;
      if (updated[productId] === 1) {
        delete updated[productId];
      } else {
        updated[productId] -= 1;
      }
      return updated;
    });
  };

  // Categories list
  const categories = ["All", "Vegetables", "Fruits", "Dairy", "Bakery", "Groceries"];

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                            p.category.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, search]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* 1. STORE HEADER */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 shadow-sm transition-colors">
        <div className="max-w-7xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Logo & Location */}
          <div className="flex items-center gap-6 shrink-0">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-orange-500 text-white rounded-xl flex items-center justify-center font-black text-lg shadow-md group-hover:scale-105 transition-transform">
                G
              </div>
              <span className="text-xl font-extrabold tracking-tight text-orange-500">grozy</span>
              <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.5 bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold rounded-md">
                10 MINS
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 max-w-[200px]">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0 animate-bounce" />
              <div className="truncate">
                <span className="block font-bold text-slate-800 dark:text-slate-200 leading-tight">Home Address</span>
                <span className="block text-[10px] text-slate-400 font-medium truncate mt-0.5">742 Evergreen Terrace</span>
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-md relative">
            <Input
              placeholder="Search for tomatoes, milk, apples..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 rounded-full border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:bg-white focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-inner"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-[15px]" />
          </div>

          {/* Cart & Partner Login */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Partner LogIn</span>
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2.5 rounded-full shadow-md shadow-emerald-600/10 active:scale-[0.98] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs">{cartTotalItems > 0 ? `${cartTotalItems} items` : "Cart"}</span>
              {cartTotalItems > 0 && (
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full border border-white/20">
                  {formatCurrency(cartSubtotal)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 mt-6">
        {/* 2. ORDER TRACKING SCREEN IF ACTIVE */}
        {showTracking ? (
          <div className="w-full max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 p-6 sm:p-8 rounded-3xl shadow-xl mt-4 animate-fade-in">
            {/* Top Close */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest block">ORDER DISPATCHED</span>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mt-1">
                  Arriving in 9 Mins
                </h2>
              </div>
              <button 
                onClick={() => setShowTracking(false)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Animated Map */}
            <div className="w-full h-44 bg-slate-100 dark:bg-slate-950 rounded-2xl relative overflow-hidden border border-slate-200 dark:border-slate-800 mb-8 flex items-center justify-center">
              {/* Abstract map lines */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-indigo-500 transform -translate-y-1/2" />
                <div className="absolute top-0 bottom-0 left-1/3 w-1.5 bg-indigo-500" />
                <div className="absolute top-0 bottom-0 left-2/3 w-1.5 bg-indigo-500" />
              </div>
              
              {/* Driver and Destination Markers */}
              <div className="absolute left-[33%] top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="w-7 h-7 bg-orange-100 dark:bg-orange-950 rounded-full flex items-center justify-center text-orange-500 border border-orange-200 dark:border-orange-900 shadow-lg animate-bounce">
                  <MapPin className="w-4 h-4 fill-orange-500" />
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Merchant</span>
              </div>

              {/* Animated delivery route line */}
              <div className="absolute left-[33%] right-[66%] top-1/2 h-1 bg-dashed bg-orange-500/50 animate-pulse" />

              {/* Driver avatar moving */}
              <div 
                className="absolute top-1/2 transform -translate-y-1/2 transition-all duration-[3500ms] flex flex-col items-center z-10"
                style={{
                  left: trackingStep === 1 ? "33%" : trackingStep === 2 ? "50%" : trackingStep === 3 ? "60%" : "66%",
                }}
              >
                <div className="w-9 h-9 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white dark:border-slate-900 animate-pulse">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-[8px] font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/60 uppercase">
                  {trackingStep === 3 ? "Near You" : "Rider"}
                </span>
              </div>

              <div className="absolute left-[66%] top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="w-7 h-7 bg-indigo-100 dark:bg-indigo-950 rounded-full flex items-center justify-center text-indigo-500 border border-indigo-200 dark:border-indigo-900 shadow-lg">
                  <Smile className="w-4 h-4 fill-indigo-500" />
                </div>
                <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase">You</span>
              </div>
            </div>

            {/* Tracking Steps Timeline */}
            <div className="flex flex-col gap-5 border-t border-slate-100 dark:border-slate-800/80 pt-6">
              {/* Step 1: Confirmed */}
              <div className="flex gap-4 items-start">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  trackingStep >= 1 ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 dark:border-slate-800 text-slate-300"
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Order Confirmed</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Grozy merchants have received your checkout ticket.</p>
                </div>
              </div>

              {/* Step 2: Preparing */}
              <div className="flex gap-4 items-start">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  trackingStep >= 2 ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 dark:border-slate-800 text-slate-300"
                }`}>
                  <PackageCheck className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Packing Groceries</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Fresh items are being sorted and packed carefully.</p>
                </div>
              </div>

              {/* Step 3: Out for Delivery */}
              <div className="flex gap-4 items-start">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  trackingStep >= 3 ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 dark:border-slate-800 text-slate-300"
                }`}>
                  <Truck className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Out for Delivery</h4>
                  <p className="text-xs text-slate-400 mt-0.5">The delivery partner is speeding towards your location.</p>
                </div>
              </div>

              {/* Step 4: Delivered */}
              <div className="flex gap-4 items-start">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  trackingStep >= 4 ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 dark:border-slate-800 text-slate-300"
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Delivered</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Order completed successfully. Enjoy your fresh groceries!</p>
                </div>
              </div>
            </div>

            {/* Placed Orders Info */}
            <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tickets Generated</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {trackingOrders.map((o: any) => (
                  <span key={o.id} className="text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300">
                    Order #{o.id}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* 3. HERO BANNER CAROUSEL */}
            <div className="relative w-full h-44 sm:h-52 bg-slate-200 dark:bg-slate-900 rounded-3xl overflow-hidden shadow-inner">
              {banners.map((banner, index) => {
                const isActive = index === activeBanner;
                return (
                  <div
                    key={banner.id}
                    className={`absolute inset-0 bg-gradient-to-r ${banner.color} p-6 sm:p-10 flex flex-col justify-between text-white transition-opacity duration-700 ${
                      isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                    }`}
                  >
                    <div className="max-w-xl">
                      <span className="text-[10px] font-black tracking-widest bg-white/20 border border-white/20 px-2.5 py-1 rounded-full uppercase">
                        {banner.discount}
                      </span>
                      <h2 className="text-xl sm:text-3xl font-black leading-tight tracking-tight mt-3">
                        {banner.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-white/80 font-medium mt-1">
                        {banner.desc}
                      </p>
                    </div>

                    <div className="flex gap-1.5 self-start">
                      {banners.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveBanner(i)}
                          className={`w-2.5 h-2.5 rounded-full transition-all ${
                            i === activeBanner ? "bg-white w-6" : "bg-white/40 hover:bg-white/60"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4. CATEGORIES LIST */}
            <div className="mt-8 flex flex-col gap-3">
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Shop by Category
              </h3>
              
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-5 py-3 rounded-2xl font-extrabold text-sm transition-all cursor-pointer whitespace-nowrap active:scale-[0.97] ${
                        isActive
                          ? "bg-orange-500 text-white shadow-lg shadow-orange-500/15"
                          : "bg-white border border-slate-100 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. PRODUCT DISPLAY GRID */}
            <div className="mt-8 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {selectedCategory === "All" ? "Fresh Storefront Catalog" : selectedCategory}
                </h3>
                <span className="text-xs text-slate-400 font-semibold">{filteredProducts.length} items available</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredProducts.length === 0 ? (
                  <div className="col-span-full py-16 text-center text-slate-400 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-3xl">
                    No products matching search criteria.
                  </div>
                ) : (
                  filteredProducts.map((p) => {
                    const quantity = cart[p.id] || 0;
                    
                    return (
                      <div
                        key={p.id}
                        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between relative group"
                      >
                        {/* Product image */}
                        <div className="w-full h-28 bg-slate-50 dark:bg-slate-950 rounded-xl relative overflow-hidden flex items-center justify-center">
                          <img 
                            src={p.image || getCategoryImage(p.category)} 
                            alt={p.name}
                            className="w-full h-full object-cover rounded-xl transform group-hover:scale-110 transition-transform duration-500"
                            loading="lazy"
                          />
                          <span className="absolute bottom-2 left-2 text-[8px] font-bold text-white uppercase tracking-widest bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded-md">
                            {p.category}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="mt-3.5 flex-1 flex flex-col">
                          <span className="text-xs text-slate-400 font-semibold block">1 unit</span>
                          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight mt-0.5 truncate group-hover:text-orange-500 transition-colors">
                            {p.name}
                          </h4>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 truncate-2-lines max-h-7 overflow-hidden leading-relaxed font-medium">
                            {p.description}
                          </span>
                        </div>

                        {/* Price & Add Selector */}
                        <div className="mt-4 flex items-center justify-between gap-2">
                          <span className="text-sm font-black text-slate-800 dark:text-white">
                            ₹{p.price.toFixed(2)}
                          </span>

                          {quantity > 0 ? (
                            <div className="flex items-center bg-emerald-600 text-white rounded-lg h-8 shadow-sm">
                              <button
                                onClick={() => removeFromCart(p.id)}
                                className="px-2.5 h-full flex items-center justify-center hover:bg-emerald-700 rounded-l-lg transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2 text-xs font-black select-none min-w-[20px] text-center">
                                {quantity}
                              </span>
                              <button
                                onClick={() => addToCart(p.id)}
                                className="px-2.5 h-full flex items-center justify-center hover:bg-emerald-700 rounded-r-lg transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(p.id)}
                              className="px-4 py-1.5 border border-orange-500 hover:bg-orange-500 hover:text-white text-orange-500 text-xs font-black rounded-lg transition-all cursor-pointer active:scale-95"
                            >
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* 6. SLIDING CART DRAWER PANEL */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
            onClick={() => setIsCartOpen(false)}
          />
          {/* Cart Drawer Panel */}
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10 animate-[fadeIn_0.2s_ease-out] border-l border-slate-100 dark:border-slate-800">
            {/* Header */}
            <div className="h-16 px-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-500" />
                <h3 className="text-lg font-black tracking-tight text-slate-800 dark:text-white">My Cart</h3>
                <span className="text-[10px] px-2 py-0.5 bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold rounded-full border border-orange-100 dark:border-orange-900/40">
                  {cartTotalItems} items
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5.5 h-5.5" />
              </button>
            </div>

            {/* Cart Content */}
            {cartTotalItems === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                <ShoppingBag className="w-16 h-16 text-slate-200 dark:text-slate-800 mb-4 animate-bounce" />
                <p className="font-bold text-sm">Your cart is empty</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] mx-auto">
                  Add fresh groceries from our catalog to place an instant checkout request!
                </p>
                <Button variant="outline" className="mt-4" onClick={() => setIsCartOpen(false)}>
                  Browse Products
                </Button>
              </div>
            ) : (
              <>
                {/* Items list */}
                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                  {cartItemsArray.map(({ productId, quantity }) => {
                    const p = products.find(prod => prod.id === productId);
                    if (!p) return null;
                    return (
                      <div
                        key={productId}
                        className="flex items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 rounded-2xl"
                      >
                        <img 
                          src={p.image || getCategoryImage(p.category)} 
                          alt={p.name} 
                          className="w-11 h-11 rounded-xl object-cover border border-slate-100 dark:border-slate-800 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">
                            {p.name}
                          </h4>
                          <span className="text-[10px] text-slate-400 block mt-0.5">₹{p.price.toFixed(2)} / unit</span>
                        </div>

                        {/* quantity */}
                        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg h-7 shadow-sm">
                          <button
                            onClick={() => removeFromCart(productId)}
                            className="px-2 h-full flex items-center justify-center text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold select-none min-w-[15px] text-center text-slate-700 dark:text-slate-300">
                            {quantity}
                          </span>
                          <button
                            onClick={() => addToCart(productId)}
                            className="px-2 h-full flex items-center justify-center text-slate-500 hover:text-emerald-500 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-slate-800 dark:text-white min-w-[50px] text-right">
                          {formatCurrency(p.price * quantity)}
                        </span>
                      </div>
                    );
                  })}

                  {/* Coupon Application Box */}
                  <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col gap-2 mt-2">
                    <span className="font-bold text-slate-800 dark:text-white block uppercase tracking-wider text-[9px]">
                      Promo Coupons
                    </span>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl">
                        <div>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                            Coupon {appliedCoupon.code} Applied!
                          </span>
                          <span className="block text-[10px] text-emerald-500 mt-0.5">
                            {appliedCoupon.discountPercent}% Discount applied to subtotal.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-[10px] font-bold text-red-500 hover:text-red-650 bg-transparent border-0 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2 items-end">
                        <Input
                          placeholder="Enter Promo Code"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          error={couponError}
                          className="py-2 text-xs"
                        />
                        <Button
                          type="button"
                          onClick={handleApplyCoupon}
                          variant="secondary"
                          size="sm"
                          className="h-10 text-xs shrink-0"
                        >
                          Apply
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Bill Details */}
                  <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col gap-2.5 text-xs text-slate-500">
                    <span className="font-bold text-slate-800 dark:text-white block uppercase tracking-wider text-[9px] mb-1">
                      Billing Information
                    </span>
                    <div className="flex justify-between">
                      <span>Item Subtotal</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(cartSubtotal)}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-405 font-bold">
                        <span>Coupon Savings ({appliedCoupon?.code})</span>
                        <span>-{formatCurrency(couponDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Delivery Partner Fee</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">₹29</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Platform Handling Charge</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">₹5</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-slate-800 dark:text-white border-t border-dashed border-slate-200 dark:border-slate-800 pt-2.5 mt-1">
                      <span>Total Amount Payable</span>
                      <span>{formatCurrency(cartSubtotal - couponDiscount + 29 + 5)}</span>
                    </div>
                  </div>

                  {/* Checkout Form */}
                  <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col gap-4 mt-2">
                    <span className="font-bold text-slate-800 dark:text-white block uppercase tracking-wider text-[9px]">
                      Customer Checkout Details
                    </span>
                    <div className="flex flex-col gap-3">
                      <Input
                        label="Full Name"
                        placeholder="e.g. John Doe"
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        required
                      />
                      <Input
                        label="Email Address"
                        placeholder="e.g. john@example.com"
                        type="email"
                        value={custEmail}
                        onChange={(e) => setCustEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Footer submit button */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 shrink-0">
                  <checkoutFetcher.Form method="post">
                    <input type="hidden" name="name" value={custName} />
                    <input type="hidden" name="email" value={custEmail} />
                    <input type="hidden" name="cart" value={JSON.stringify(cartItemsArray)} />
                    {appliedCoupon && <input type="hidden" name="couponCode" value={appliedCoupon.code} />}
                    
                    <Button
                      type="submit"
                      variant="primary"
                      className="w-full bg-emerald-600 hover:bg-emerald-500 font-extrabold shadow-lg shadow-emerald-600/10 py-3.5 flex items-center justify-center gap-2"
                      isLoading={checkoutFetcher.state === "submitting"}
                      disabled={!custName.trim() || !custEmail.trim()}
                    >
                      <span>Proceed to Place Order</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </Button>
                  </checkoutFetcher.Form>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
