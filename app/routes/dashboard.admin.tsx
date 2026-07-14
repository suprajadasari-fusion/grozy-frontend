import { useLoaderData, useFetcher } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin";
import { requireAdmin } from "../utils/session.server";
import { mockApi, getCategoryImage } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { AreaChart } from "../components/charts";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { 
  Users, 
  Layers, 
  IndianRupee, 
  TrendingUp, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const metrics = await mockApi.getAdminMetrics();
  const vendors = await mockApi.getVendors();
  const products = await mockApi.getAllActiveProducts();
  return { metrics, vendors, products };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const actionType = formData.get("actionType")?.toString();
  const vendorId = formData.get("vendorId")?.toString();

  if (!vendorId || !actionType) {
    return { error: "Missing required fields" };
  }

  if (actionType === "approve") {
    await mockApi.updateVendorStatus(vendorId, "Active");
  } else if (actionType === "suspend") {
    await mockApi.updateVendorStatus(vendorId, "Suspended");
  }

  return { success: true };
}

export default function AdminOverview() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const queryClient = useQueryClient();

  // 1. TanStack Query for metrics (loaded from SSR initialData)
  const { data: metrics } = useQuery({
    queryKey: ["adminMetrics"],
    queryFn: () => mockApi.getAdminMetrics(),
    initialData: initialData.metrics,
    refetchInterval: 30000, // Background updates every 30s
  });

  // 2. TanStack Query for vendors list
  const { data: vendors, refetch: refetchVendors } = useQuery({
    queryKey: ["adminVendors"],
    queryFn: () => mockApi.getVendors(),
    initialData: initialData.vendors,
  });

  // 3. TanStack Query for active products
  const { data: allProducts } = useQuery({
    queryKey: ["adminActiveProducts"],
    queryFn: () => mockApi.getAllActiveProducts(),
    initialData: initialData.products,
  });

  // Filter for pending vendors requiring action
  const pendingVendors = vendors.filter(v => v.status === "Pending");

  // Format currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          System Overview
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Global platform activity, financials, and pending vendor approvals.
        </p>
      </div>

      {/* Stats Widgets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Platform Sales
            </span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {formatCurrency(metrics.totalSystemSales)}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5 mt-1">
              +14.2% <span className="text-slate-400 dark:text-slate-500 font-medium">from last month</span>
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Platform Revenue (10%)
            </span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {formatCurrency(metrics.platformRevenue)}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5 mt-1">
              +12.8% <span className="text-slate-400 dark:text-slate-500 font-medium">platform earnings</span>
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Active Vendors
            </span>
            <div className="p-2 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {metrics.activeVendors}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block mt-1">
              Out of {vendors.length} registered
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Products
            </span>
            <div className="p-2 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-800 dark:text-white">
              {metrics.totalSystemProducts}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold block mt-1">
              Live items in marketplace
            </span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart Widget */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Platform Revenue Trend</CardTitle>
            <CardDescription>Estimated monthly commission margins (INR)</CardDescription>
          </CardHeader>
          <CardContent className="h-60 flex items-end">
            <AreaChart data={metrics.platformChart} dataKey="revenue" />
          </CardContent>
        </Card>

        {/* Quick Pending Approvals Widget */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Pending Approvals</CardTitle>
              {pendingVendors.length > 0 && (
                <Badge variant="warning">{pendingVendors.length} New</Badge>
              )}
            </div>
            <CardDescription>Vendors awaiting activation</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {pendingVendors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400">
                <CheckCircle className="w-10 h-10 text-emerald-500 mb-2.5" />
                <p className="text-sm font-semibold">All caught up!</p>
                <p className="text-xs">No pending vendor applications.</p>
              </div>
            ) : (
              pendingVendors.map((vendor) => (
                <div 
                  key={vendor.id}
                  className="p-4 border border-slate-100 dark:border-slate-800/80 rounded-xl flex flex-col gap-3 hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                        {vendor.name}
                      </h4>
                      <span className="text-xs text-slate-400 dark:text-slate-500 block truncate">
                        {vendor.email}
                      </span>
                    </div>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                  <div className="flex gap-2">
                    <fetcher.Form method="post" className="flex-1">
                      <input type="hidden" name="vendorId" value={vendor.id} />
                      <input type="hidden" name="actionType" value="approve" />
                      <Button 
                        type="submit" 
                        variant="primary" 
                        size="sm" 
                        className="w-full"
                        isLoading={fetcher.state === "submitting" && fetcher.formData?.get("vendorId") === vendor.id}
                      >
                        Approve
                      </Button>
                    </fetcher.Form>
                    <fetcher.Form method="post" className="flex-1">
                      <input type="hidden" name="vendorId" value={vendor.id} />
                      <input type="hidden" name="actionType" value="suspend" />
                      <Button 
                        type="submit" 
                        variant="outline" 
                        size="sm" 
                        className="w-full text-red-500 hover:text-red-600 dark:hover:bg-red-950/20"
                        isLoading={fetcher.state === "submitting" && fetcher.formData?.get("vendorId") === vendor.id}
                      >
                        Reject
                      </Button>
                    </fetcher.Form>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Marketplace Products */}
      <Card>
        <CardHeader>
          <CardTitle>Marketplace Catalog Preview</CardTitle>
          <CardDescription>Live active products across all vendors</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {allProducts.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="group relative bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl overflow-hidden hover:shadow-lg hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-300"
              >
                <div className="w-full h-24 overflow-hidden">
                  <img
                    src={product.image || getCategoryImage(product.category)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="p-2.5">
                  <h4 className="text-[11px] font-bold text-slate-800 dark:text-white truncate">
                    {product.name}
                  </h4>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                      ₹{product.price}
                    </span>
                    <span className="text-[9px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                      {product.category}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
