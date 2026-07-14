import { useLoaderData } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor";
import { requireVendor } from "../utils/session.server";
import { mockApi, getCategoryImage } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { AreaChart, DonutChart } from "../components/charts";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { 
  ShoppingBag, 
  IndianRupee, 
  Package, 
  Clock,
  ArrowUpRight,
  Star
} from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const vendor = await requireVendor(request);
  const metrics = await mockApi.getVendorMetrics(vendor.vendorId);
  const orders = await mockApi.getOrders(vendor.vendorId);
  const products = await mockApi.getProducts(vendor.vendorId);
  return { metrics, orders, products, vendor };
}

export default function VendorOverview() {
  const { metrics: initialMetrics, orders: initialOrders, products: initialProducts, vendor } = useLoaderData<typeof loader>();

  // 1. TanStack Query for vendor metrics
  const { data: metrics } = useQuery({
    queryKey: ["vendorMetrics", vendor.vendorId],
    queryFn: () => mockApi.getVendorMetrics(vendor.vendorId),
    initialData: initialMetrics,
    refetchInterval: 15000, // Refresh every 15s for vendor real-time feel
  });

  // 2. TanStack Query for vendor orders
  const { data: orders } = useQuery({
    queryKey: ["vendorOrdersList", vendor.vendorId],
    queryFn: () => mockApi.getOrders(vendor.vendorId),
    initialData: initialOrders,
  });

  // 3. TanStack Query for vendor products (for top products widget)
  const { data: vendorProducts } = useQuery({
    queryKey: ["vendorProducts", vendor.vendorId],
    queryFn: () => mockApi.getProducts(vendor.vendorId),
    initialData: initialProducts,
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge variant="warning">Pending</Badge>;
      case "Shipped":
        return <Badge variant="info">Shipped</Badge>;
      case "Delivered":
        return <Badge variant="success">Delivered</Badge>;
      default:
        return <Badge variant="danger">Cancelled</Badge>;
    }
  };

  const formatTimestamp = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Convert order breakdown metrics for the Donut Chart
  const donutData = [
    { name: "Pending", value: metrics.orderBreakdown.pending, color: "#f59e0b" },
    { name: "Shipped", value: metrics.orderBreakdown.shipped, color: "#6366f1" },
    { name: "Delivered", value: metrics.orderBreakdown.delivered, color: "#10b981" },
    { name: "Cancelled", value: metrics.orderBreakdown.cancelled, color: "#ef4444" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title banner */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Welcome Back, {vendor.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor your storefront operations, product inventory, and customer purchases.
        </p>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Gross Store Sales
            </span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {formatCurrency(metrics.totalSales)}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium block mt-1">
              Cumulative lifetime earnings
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Orders Volume
            </span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {metrics.totalOrders}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium block mt-1">
              Total orders handled
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Active Products
            </span>
            <div className="p-2 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {metrics.activeProducts}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium block mt-1">
              Live items visible to customers
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Pending Actions
            </span>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {metrics.pendingOrdersCount}
            </span>
            <span className={`text-xs font-bold block mt-1 ${metrics.pendingOrdersCount > 0 ? "text-amber-600 dark:text-amber-400" : "text-slate-400"}`}>
              {metrics.pendingOrdersCount > 0 ? "Requires packing/shipping" : "Catalog fully processed"}
            </span>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Curve */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales Revenue Performance</CardTitle>
            <CardDescription>Estimated revenue margins (INR) by month</CardDescription>
          </CardHeader>
          <CardContent className="h-60 flex items-end">
            <AreaChart data={metrics.salesChart} dataKey="sales" color="#10b981" fillColor="url(#sales-gradient)" />
            {/* Custom definition for the green gradient area */}
            <svg className="absolute w-0 h-0">
              <defs>
                <linearGradient id="sales-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
            </svg>
          </CardContent>
        </Card>

        {/* Order Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Fulfillment Ratios</CardTitle>
            <CardDescription>Composition analysis of customer orders</CardDescription>
          </CardHeader>
          <CardContent className="h-60 flex items-center justify-center">
            <DonutChart data={donutData} />
          </CardContent>
        </Card>
      </div>

      {/* Top Products with Images */}
      <Card>
        <CardHeader>
          <CardTitle>Top Products</CardTitle>
          <CardDescription>Your active product catalog with live images</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {vendorProducts.filter(p => p.status === 'active').slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="group relative bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl overflow-hidden hover:shadow-lg hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-300"
              >
                <div className="w-full h-28 overflow-hidden">
                  <img
                    src={product.image || getCategoryImage(product.category)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="p-3">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">
                    {product.name}
                  </h4>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                      ₹{product.price}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {product.stock} in stock
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Orders table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Most recent store sales events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden border border-slate-100 dark:border-slate-800/60 rounded-xl">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Purchase Date</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Fulfillment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-slate-400">
                      No orders placed yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.slice(0, 5).map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <span className="font-bold text-xs uppercase text-slate-400 block tracking-wide">
                          #{order.id}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 dark:text-white text-sm">
                            {order.customerName}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            {order.customerEmail}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-500">
                          {formatTimestamp(order.orderDate)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-bold text-slate-800 dark:text-white">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
