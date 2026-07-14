import { useLoaderData } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.analytics";
import { requireVendor } from "../utils/session.server";
import { mockApi } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Button } from "../components/ui/button";
import { AreaChart, DonutChart } from "../components/charts";
import { useState, useMemo } from "react";
import { Download, Printer, TrendingUp, DollarSign, FileSpreadsheet, Package, ShoppingBag } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const vendor = await requireVendor(request);
  const metrics = await mockApi.getVendorMetrics(vendor.vendorId);
  const bestsellers = await mockApi.getBestSellingProducts(vendor.vendorId);
  return { metrics, bestsellers, vendor };
}

export default function VendorAnalytics() {
  const initialData = useLoaderData<typeof loader>();

  // 1. TanStack Query
  const { data: metrics } = useQuery({
    queryKey: ["vendorAnalyticsMetrics", initialData.vendor.vendorId],
    queryFn: () => mockApi.getVendorMetrics(initialData.vendor.vendorId),
    initialData: initialData.metrics,
  });

  const { data: bestsellers } = useQuery({
    queryKey: ["vendorBestsellersList", initialData.vendor.vendorId],
    queryFn: () => mockApi.getBestSellingProducts(initialData.vendor.vendorId),
    initialData: initialData.bestsellers,
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);
  };

  // Convert order breakdown for Donut Chart
  const donutData = useMemo(() => [
    { name: "Pending", value: metrics.orderBreakdown.pending, color: "#f59e0b" },
    { name: "Shipped", value: metrics.orderBreakdown.shipped, color: "#6366f1" },
    { name: "Delivered", value: metrics.orderBreakdown.delivered, color: "#10b981" },
    { name: "Cancelled", value: metrics.orderBreakdown.cancelled, color: "#ef4444" },
  ], [metrics]);

  // Average Order Value (AOV)
  const aov = useMemo(() => {
    return metrics.totalOrders > 0 ? metrics.totalSales / metrics.totalOrders : 0;
  }, [metrics]);

  // Platform Commission estimation (assume 10% marketplace commission fee)
  const estimatedCommissions = useMemo(() => {
    return metrics.totalSales * 0.1;
  }, [metrics]);

  const netPayout = useMemo(() => {
    return metrics.totalSales - estimatedCommissions;
  }, [metrics]);

  // Simulated Monthly Revenue Table Breakdown
  const monthlyRevenueData = useMemo(() => [
    { month: "June 2026", gross: metrics.totalSales * 0.25, orders: Math.round(metrics.totalOrders * 0.25), commission: metrics.totalSales * 0.25 * 0.1, payout: metrics.totalSales * 0.25 * 0.9 },
    { month: "May 2026", gross: metrics.totalSales * 0.18, orders: Math.round(metrics.totalOrders * 0.18), commission: metrics.totalSales * 0.18 * 0.1, payout: metrics.totalSales * 0.18 * 0.9 },
    { month: "April 2026", gross: metrics.totalSales * 0.20, orders: Math.round(metrics.totalOrders * 0.20), commission: metrics.totalSales * 0.20 * 0.1, payout: metrics.totalSales * 0.20 * 0.9 },
    { month: "March 2026", gross: metrics.totalSales * 0.12, orders: Math.round(metrics.totalOrders * 0.12), commission: metrics.totalSales * 0.12 * 0.1, payout: metrics.totalSales * 0.12 * 0.9 },
    { month: "February 2026", gross: metrics.totalSales * 0.15, orders: Math.round(metrics.totalOrders * 0.15), commission: metrics.totalSales * 0.15 * 0.1, payout: metrics.totalSales * 0.15 * 0.9 },
    { month: "January 2026", gross: metrics.totalSales * 0.10, orders: Math.round(metrics.totalOrders * 0.10), commission: metrics.totalSales * 0.10 * 0.1, payout: metrics.totalSales * 0.10 * 0.9 },
  ], [metrics]);

  const handleExportCSV = (type: 'revenue' | 'bestsellers') => {
    let headers = "";
    let rows = "";
    let filename = "";

    if (type === 'revenue') {
      headers = "Month Year,Gross Sales (₹),Order Count,Est Marketplace Fee (₹),Net Payout Earnings (₹)\n";
      rows = monthlyRevenueData.map(r => {
        return `"${r.month}",${r.gross.toFixed(2)},${r.orders},${r.commission.toFixed(2)},${r.payout.toFixed(2)}`;
      }).join("\n");
      filename = `grozy_revenue_report_${initialData.vendor.id}.csv`;
    } else {
      headers = "Product ID,Product Name,Category,Unit Price (₹),Units Sold,Total Revenue (₹)\n";
      rows = bestsellers.map(b => {
        return `"${b.id}","${b.name}","${b.category}",${b.price},${b.unitsSold || 0},${b.revenue || 0}`;
      }).join("\n");
      filename = `grozy_bestsellers_report_${initialData.vendor.id}.csv`;
    }

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 print:p-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Sales & Analytics Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review detailed charts, export bestseller lists, and analyze monthly revenue margins.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Printer className="w-4 h-4 mr-1.5" /> Print Reports
        </Button>
      </div>

      <div className="hidden print:block border-b pb-4 mb-4">
        <h1 className="text-2xl font-black">Grozy Marketplace Performance Analytics</h1>
        <p className="text-xs text-slate-450 mt-1">Store Name: {initialData.vendor.name} | Vendor ID: {initialData.vendor.id}</p>
        <p className="text-[10px] text-slate-400">Date Generated: {new Date().toLocaleString()}</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex justify-between items-center text-slate-500 text-xs">
            <span className="font-semibold block uppercase tracking-wider">Gross Sales</span>
            <DollarSign className="w-4.5 h-4.5 text-indigo-500" />
          </div>
          <span className="text-xl font-black text-slate-850 dark:text-white mt-3 block">
            {formatCurrency(metrics.totalSales)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">100% storefront income</span>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-center text-slate-500 text-xs">
            <span className="font-semibold block uppercase tracking-wider">Estimated Fee (10%)</span>
            <TrendingUp className="w-4.5 h-4.5 text-amber-500" />
          </div>
          <span className="text-xl font-black text-slate-855 dark:text-white mt-3 block">
            {formatCurrency(estimatedCommissions)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Deducted commission</span>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-center text-slate-500 text-xs">
            <span className="font-semibold block uppercase tracking-wider">Net Payouts</span>
            <ShoppingBag className="w-4.5 h-4.5 text-emerald-500" />
          </div>
          <span className="text-xl font-black text-emerald-600 mt-3 block">
            {formatCurrency(netPayout)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Deposited into account</span>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-center text-slate-500 text-xs">
            <span className="font-semibold block uppercase tracking-wider">Avg Order Value</span>
            <Package className="w-4.5 h-4.5 text-indigo-500" />
          </div>
          <span className="text-xl font-black text-slate-850 dark:text-white mt-3 block">
            {formatCurrency(aov)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Across {metrics.totalOrders} total sales</span>
        </Card>
      </div>

      {/* Visual Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales Trend Curve</CardTitle>
            <CardDescription>Monthly Gross Revenues (₹) Timeline</CardDescription>
          </CardHeader>
          <CardContent className="h-60 flex items-end">
            <AreaChart data={metrics.salesChart} dataKey="sales" color="#6366f1" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fulfillment Distribution</CardTitle>
            <CardDescription>Order statuses percentage composition</CardDescription>
          </CardHeader>
          <CardContent className="h-60 flex items-center justify-center">
            <DonutChart data={donutData} />
          </CardContent>
        </Card>
      </div>

      {/* Tables Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product Performance bestsellers report */}
        <Card className="flex flex-col h-full">
          <CardHeader className="flex flex-row justify-between items-center pb-2 shrink-0">
            <div>
              <CardTitle>Product Performance Bestsellers</CardTitle>
              <CardDescription>Catalog items ranked by quantities ordered</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => handleExportCSV('bestsellers')} className="print:hidden h-8 text-xs font-bold px-2.5">
              <Download className="w-3.5 h-3.5 mr-1" /> Excel
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto border-t border-slate-50 dark:border-slate-850">
            <div className="max-h-[350px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Units Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bestsellers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-slate-400">
                        No orders recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    bestsellers.slice(0, 7).map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <span className="font-bold text-slate-800 dark:text-slate-205 text-xs truncate max-w-[150px] block">
                            {p.name}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[10px] font-semibold text-slate-400">{p.category}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-slate-650 dark:text-slate-400">₹{p.price}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-bold text-slate-705 dark:text-slate-300">{p.unitsSold || 0}</span>
                        </TableCell>
                        <TableCell className="text-right font-black text-xs text-slate-850 dark:text-white">
                          {formatCurrency(p.revenue || 0)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Revenue spreadsheet report */}
        <Card className="flex flex-col h-full">
          <CardHeader className="flex flex-row justify-between items-center pb-2 shrink-0">
            <div>
              <CardTitle>Revenue Reports Ledger</CardTitle>
              <CardDescription>Monthly payouts breakdown and platform charges</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => handleExportCSV('revenue')} className="print:hidden h-8 text-xs font-bold px-2.5">
              <Download className="w-3.5 h-3.5 mr-1" /> Excel
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto border-t border-slate-50 dark:border-slate-850">
            <div className="max-h-[350px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Gross Income</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Marketplace Fee</TableHead>
                    <TableHead className="text-right">Payout Net</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlyRevenueData.map((r, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">{r.month}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-semibold text-slate-800 dark:text-white">{formatCurrency(r.gross)}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-500 font-semibold">{r.orders} sales</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-red-500 font-medium">-{formatCurrency(r.commission)}</span>
                      </TableCell>
                      <TableCell className="text-right font-black text-xs text-emerald-600 dark:text-emerald-450">
                        {formatCurrency(r.payout)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
