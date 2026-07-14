import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.inventory";
import { requireVendor } from "../utils/session.server";
import { mockApi, type Product } from "../api/mock";
import { Card } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useState, useMemo } from "react";
import { AlertCircle, ArrowUpRight, Download, Printer, RefreshCw, SlidersHorizontal, ShieldAlert, PackageCheck } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const vendor = await requireVendor(request);
  const products = await mockApi.getProducts(vendor.vendorId);
  return { products, vendor };
}

export async function action({ request }: Route.ActionArgs) {
  const vendor = await requireVendor(request);
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();
  const productId = formData.get("productId")?.toString();

  if (!productId || !intent) {
    return { error: "Missing required variables" };
  }

  try {
    if (intent === "restock") {
      const quantity = Number(formData.get("quantity") || 0);
      if (isNaN(quantity) || quantity <= 0) {
        return { error: "Quantity must be greater than 0" };
      }
      const prodList = await mockApi.getProducts(vendor.vendorId);
      const prod = prodList.find(p => p.id === productId);
      if (!prod) throw new Error("Product not found");

      await mockApi.updateProduct(vendor.vendorId, productId, { stock: prod.stock + quantity });
      return { success: true, message: `Restocked ${quantity} units of ${prod.name}!` };
    }

    if (intent === "threshold") {
      const threshold = Number(formData.get("threshold") || 0);
      if (isNaN(threshold) || threshold < 0) {
        return { error: "Threshold cannot be negative" };
      }
      await mockApi.updateProduct(vendor.vendorId, productId, { lowStockThreshold: threshold });
      return { success: true, message: "Low stock alert threshold updated!" };
    }
  } catch (err: any) {
    return { error: err.message || "Failed to update database" };
  }
  return null;
}

export default function VendorInventory() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: products, refetch } = useQuery({
    queryKey: ["vendorInventoryList", initialData.vendor.vendorId],
    queryFn: () => mockApi.getProducts(initialData.vendor.vendorId),
    initialData: initialData.products,
  });

  const [filterType, setFilterType] = useState<"All" | "Low" | "Out" | "Healthy">("All");

  // Local state for tracking quick edit values
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<"restock" | "threshold" | null>(null);
  const [tempVal, setTempVal] = useState("");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);
  };

  // Metrics
  const totalStockValue = useMemo(() => {
    return products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  }, [products]);

  const outOfStockCount = useMemo(() => {
    return products.filter(p => p.stock === 0).length;
  }, [products]);

  const lowStockCount = useMemo(() => {
    return products.filter(p => p.stock > 0 && p.stock < (p.lowStockThreshold || 20)).length;
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const isLow = p.stock > 0 && p.stock < (p.lowStockThreshold || 20);
      if (filterType === "Low") return isLow;
      if (filterType === "Out") return p.stock === 0;
      if (filterType === "Healthy") return p.stock >= (p.lowStockThreshold || 20);
      return true;
    });
  }, [products, filterType]);

  const handleExportCSV = () => {
    const headers = "Product ID,Product Name,Category,Price (₹),Current Stock,Low Stock Threshold,Inventory Value (₹),Status\n";
    const rows = products.map(p => {
      const thresh = p.lowStockThreshold || 20;
      const isLow = p.stock < thresh;
      const status = p.stock === 0 ? "OUT OF STOCK" : isLow ? "LOW STOCK ALERT" : "HEALTHY STOCK";
      return `"${p.id}","${p.name}","${p.category}",${p.price},${p.stock},${thresh},${p.price * p.stock},"${status}"`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `grozy_inventory_${initialData.vendor.id}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const handleOpenEdit = (id: string, field: "restock" | "threshold") => {
    setEditingId(id);
    setEditingField(field);
    setTempVal("");
  };

  const handleSaveEdit = (p: Product) => {
    if (!editingId || !tempVal.trim()) return;
    const num = Number(tempVal);
    if (isNaN(num)) return;

    fetcher.submit(
      {
        productId: editingId,
        intent: editingField === "restock" ? "restock" : "threshold",
        [editingField === "restock" ? "quantity" : "threshold"]: tempVal
      },
      { method: "post" }
    );

    setEditingId(null);
    setEditingField(null);
  };

  return (
    <div className="flex flex-col gap-6 print:p-0">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Inventory Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor catalog stock values, configure low stock thresholds, and submit quick warehouse restocks.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-1.5" /> Export Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrintPDF}>
            <Printer className="w-4 h-4 mr-1.5" /> Print PDF
          </Button>
        </div>
      </div>

      {/* Printable Page Header */}
      <div className="hidden print:block border-b pb-4 mb-4">
        <h1 className="text-2xl font-black">Grozy Marketplace Inventory Report</h1>
        <p className="text-xs text-slate-450 mt-1">Vendor Storefront: {initialData.vendor.name} ({initialData.vendor.email})</p>
        <p className="text-[10px] text-slate-400">Report Date: {new Date().toLocaleString()}</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Total Stock Value</span>
            <span className="text-2xl font-black text-slate-855 dark:text-white mt-1 block">{formatCurrency(totalStockValue)}</span>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded-xl">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider font-semibold">Low Stock Products</span>
            <span className="text-2xl font-black text-amber-500 mt-1 block">{lowStockCount}</span>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-500 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Out of Stock</span>
            <span className="text-2xl font-black text-red-500 mt-1 block">{outOfStockCount}</span>
          </div>
          <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-500 rounded-xl">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-x-auto gap-2 self-start py-2.5 print:hidden">
        {(["All", "Low", "Out", "Healthy"] as const).map((type) => {
          const count = type === "All" 
            ? products.length 
            : type === "Low" 
              ? lowStockCount 
              : type === "Out" 
                ? outOfStockCount 
                : products.length - lowStockCount - outOfStockCount;
          
          return (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === type
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700/60 dark:text-slate-300"
              }`}
            >
              <span>{type === "Low" ? "Low Stock" : type === "Out" ? "Out of Stock" : type === "Healthy" ? "Healthy" : "All Products"}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                filterType === type 
                  ? "bg-white/20 text-white" 
                  : "bg-slate-200/60 dark:bg-slate-700 text-slate-500"
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Unit Price</TableHead>
              <TableHead>Current Stock</TableHead>
              <TableHead>Low Stock Alert</TableHead>
              <TableHead>Inventory Value</TableHead>
              <TableHead className="text-right print:hidden">Stock Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-400">
                  No inventory products matching filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((p) => {
                const thresh = p.lowStockThreshold || 20;
                const isLow = p.stock < thresh;
                const status = p.stock === 0 ? "Out of Stock" : isLow ? "Low Stock" : "Healthy";
                
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg shrink-0 border dark:border-slate-800" />
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-850 dark:text-white text-sm">{p.name}</span>
                          <span className="text-[10px] text-slate-400 mt-0.5">ID: {p.id}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{p.category}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{formatCurrency(p.price)}</span>
                    </TableCell>
                    <TableCell>
                      {editingId === p.id && editingField === "restock" ? (
                        <div className="flex items-center gap-1.5 max-w-[120px] print:hidden">
                          <Input
                            type="number"
                            value={tempVal}
                            onChange={(e) => setTempVal(e.target.value)}
                            placeholder="+ Qty"
                            className="h-8 text-xs py-1 px-2"
                          />
                          <Button size="sm" variant="primary" className="h-8 py-1 px-2 text-xs" onClick={() => handleSaveEdit(p)}>
                            Save
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group/stock">
                          <span className={`text-sm font-black ${p.stock === 0 ? 'text-red-500' : isLow ? 'text-amber-500' : 'text-slate-800 dark:text-white'}`}>
                            {p.stock}
                          </span>
                          <button
                            onClick={() => handleOpenEdit(p.id, "restock")}
                            className="hidden group-hover/stock:inline-block p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-850 text-indigo-505 text-[10px] font-bold cursor-pointer print:hidden"
                          >
                            + Restock
                          </button>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === p.id && editingField === "threshold" ? (
                        <div className="flex items-center gap-1.5 max-w-[120px] print:hidden">
                          <Input
                            type="number"
                            value={tempVal}
                            onChange={(e) => setTempVal(e.target.value)}
                            placeholder="Limit"
                            className="h-8 text-xs py-1 px-2"
                          />
                          <Button size="sm" variant="primary" className="h-8 py-1 px-2 text-xs" onClick={() => handleSaveEdit(p)}>
                            Save
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group/thresh">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              &lt; {thresh} units
                            </span>
                            {p.stock === 0 ? (
                              <Badge variant="danger">Out</Badge>
                            ) : isLow ? (
                              <Badge variant="warning">Alert</Badge>
                            ) : (
                              <Badge variant="success">OK</Badge>
                            )}
                          </div>
                          <button
                            onClick={() => handleOpenEdit(p.id, "threshold")}
                            className="hidden group-hover/thresh:inline-block p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-850 text-indigo-500 text-[10px] font-bold cursor-pointer print:hidden"
                          >
                            Edit
                          </button>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-bold text-slate-800 dark:text-white">
                        {formatCurrency(p.price * p.stock)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right print:hidden">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" className="h-8 text-xs font-bold" onClick={() => handleOpenEdit(p.id, "restock")}>
                          Restock
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => handleOpenEdit(p.id, "threshold")}>
                          Alert Limit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
