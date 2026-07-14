import { useLoaderData, useFetcher } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.products";
import { requireVendor } from "../utils/session.server";
import { mockApi, type Product, getCategoryImage } from "../api/mock";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Select } from "../components/ui/select";
import { useState, useEffect, useRef } from "react";
import { z } from "zod";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Package,
  AlertCircle,
  X,
  ImageIcon,
  ShoppingBag,
  Tag,
  Layers,
  Eye,
  EyeOff
} from "lucide-react";

// Product Form Validation Schema
const productSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  price: z.preprocess(
    (val) => Number(val), 
    z.number().positive("Price must be greater than zero")
  ),
  stock: z.preprocess(
    (val) => Number(val), 
    z.number().int().nonnegative("Stock cannot be negative")
  ),
  category: z.string().min(1, "Category is required"),
  status: z.enum(["active", "draft"]),
  description: z.string().trim().min(5, "Description must be at least 5 characters"),
});

export async function loader({ request }: Route.LoaderArgs) {
  const vendor = await requireVendor(request);
  const products = await mockApi.getProducts(vendor.vendorId);
  return { products, vendor };
}

export async function action({ request }: Route.ActionArgs) {
  const vendor = await requireVendor(request);
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();

  if (intent === "delete") {
    const id = formData.get("productId")?.toString();
    if (!id) return { error: "Product ID missing" };
    try {
      await mockApi.deleteProduct(vendor.vendorId, id);
      return { success: true, intent: "delete" };
    } catch (e: any) {
      return { error: e.message || "Failed to delete" };
    }
  }

  // Handle Create or Update
  const name = formData.get("name");
  const price = formData.get("price");
  const stock = formData.get("stock");
  const category = formData.get("category");
  const status = formData.get("status");
  const description = formData.get("description");
  const id = formData.get("productId")?.toString();

  const validated = productSchema.safeParse({ name, price, stock, category, status, description });
  if (!validated.success) {
    const fieldErrors = validated.error.flatten().fieldErrors;
    return {
      error: "Invalid input data",
      errors: {
        name: fieldErrors.name?.[0],
        price: fieldErrors.price?.[0],
        stock: fieldErrors.stock?.[0],
        category: fieldErrors.category?.[0],
        status: fieldErrors.status?.[0],
        description: fieldErrors.description?.[0],
      },
    };
  }

  try {
    if (intent === "edit" && id) {
      await mockApi.updateProduct(vendor.vendorId, id, validated.data);
      return { success: true, intent: "edit" };
    } else {
      await mockApi.createProduct(vendor.vendorId, validated.data);
      return { success: true, intent: "create" };
    }
  } catch (e: any) {
    return { error: e.message || "Failed to save product" };
  }
}

export default function VendorProducts() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const queryClient = useQueryClient();
  
  // 1. TanStack Query
  const { data: products, refetch } = useQuery({
    queryKey: ["vendorProductsList", initialData.vendor.vendorId],
    queryFn: () => mockApi.getProducts(initialData.vendor.vendorId),
    initialData: initialData.products,
  });

  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [status, setStatus] = useState<"active" | "draft">("active");
  const [description, setDescription] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // Reset form fields
  const resetForm = () => {
    setName("");
    setPrice("");
    setStock("");
    setCategory("Vegetables");
    setStatus("active");
    setDescription("");
  };

  // Sync edit values
  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setPrice(editingProduct.price.toString());
      setStock(editingProduct.stock.toString());
      setCategory(editingProduct.category);
      setStatus(editingProduct.status);
      setDescription(editingProduct.description);
    } else {
      resetForm();
    }
  }, [editingProduct, drawerOpen]);

  // Close drawer and refetch on action success
  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && (fetcher.data as any).success) {
      setDrawerOpen(false);
      setEditingProduct(null);
      resetForm();
      // Refetch to update the list
      refetch();
    }
  }, [fetcher.state, fetcher.data]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    resetForm();
    setDrawerOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingProduct(null);
    resetForm();
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const errors = (fetcher.data as any)?.errors || {};
  const actionError = (fetcher.data as any)?.error && !(fetcher.data as any)?.errors ? (fetcher.data as any).error : null;
  const isSaving = fetcher.state === "submitting" && fetcher.formData?.get("intent") !== "delete";

  const categories = [
    { value: "Vegetables", label: "🥬 Vegetables" },
    { value: "Fruits", label: "🍎 Fruits" },
    { value: "Dairy", label: "🥛 Dairy" },
    { value: "Bakery", label: "🍞 Bakery" },
    { value: "Groceries", label: "🛒 Groceries" },
  ];

  // Stats
  const activeCount = products.filter(p => p.status === "active").length;
  const draftCount = products.filter(p => p.status === "draft").length;
  const lowStockCount = products.filter(p => p.stock < 20).length;

  // Preview image for the form
  const previewImage = editingProduct?.image || getCategoryImage(category);

  return (
    <div className="flex flex-col gap-6">
      {/* Title Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Product Catalog
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, update, and manage products visible to the public.
          </p>
        </div>
        <Button variant="primary" size="lg" onClick={handleOpenAdd}>
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-black text-slate-800 dark:text-white">{products.length}</span>
            <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Total</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-black text-slate-800 dark:text-white">{activeCount}</span>
            <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Active</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl">
            <EyeOff className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-black text-slate-800 dark:text-white">{draftCount}</span>
            <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Draft</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${lowStockCount > 0 ? 'bg-red-50 dark:bg-red-950/40 text-red-500' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500'}`}>
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-black text-slate-800 dark:text-white">{lowStockCount}</span>
            <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Low Stock</span>
          </div>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative w-full sm:max-w-sm">
        <Input
          placeholder="Search products by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-[13px]" />
      </div>

      {/* Product Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-16 text-center">
            <Package className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-700" />
            <p className="font-bold text-sm text-slate-500">No products found</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search or add a new product.</p>
          </div>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p.id}
              className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-300"
            >
              {/* Product Image */}
              <div className="w-full h-36 relative overflow-hidden bg-slate-50 dark:bg-slate-950">
                <img
                  src={p.image || getCategoryImage(p.category)}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                {/* Status Badge Overlay */}
                <div className="absolute top-3 left-3">
                  <Badge variant={p.status === "active" ? "success" : "neutral"}>
                    {p.status === "active" ? "Live" : "Draft"}
                  </Badge>
                </div>
                {/* Low stock warning */}
                {p.stock < 20 && (
                  <div className="absolute top-3 right-3">
                    <span className="text-[9px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                      LOW STOCK
                    </span>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                      {p.name}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-md mt-1 inline-block">
                      {p.category}
                    </span>
                  </div>
                  <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 shrink-0">
                    ₹{p.price}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {p.description}
                </p>

                {/* Stock & Actions Bar */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                  <span className={`text-xs font-bold ${p.stock < 20 ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
                    {p.stock} in stock
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-all cursor-pointer"
                      title="Edit product"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <fetcher.Form method="post">
                      <input type="hidden" name="productId" value={p.id} />
                      <input type="hidden" name="intent" value="delete" />
                      <button
                        type="submit"
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                        title="Delete product"
                      >
                        {fetcher.state === "submitting" && fetcher.formData?.get("productId") === p.id && fetcher.formData?.get("intent") === "delete" ? (
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </fetcher.Form>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ═══ SLIDING DRAWER PANEL (replaces old modal) ═══ */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
            onClick={handleCloseDrawer}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10 animate-[fadeIn_0.2s_ease-out] border-l border-slate-100 dark:border-slate-800">
            {/* ── The ENTIRE panel is one fetcher.Form ── */}
            <fetcher.Form
              ref={formRef}
              method="post"
              className="flex flex-col h-full"
            >
              <input type="hidden" name="intent" value={editingProduct ? "edit" : "create"} />
              {editingProduct && <input type="hidden" name="productId" value={editingProduct.id} />}

              {/* Drawer Header */}
              <div className="h-16 px-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
                    {editingProduct ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-base font-black tracking-tight text-slate-800 dark:text-white">
                      {editingProduct ? "Edit Product" : "Add New Product"}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {editingProduct ? `Editing: ${editingProduct.name}` : "Fill in all fields to publish"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content (scrollable) */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                {/* Error Banner */}
                {actionError && (
                  <div className="p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span className="text-xs font-semibold text-red-600 dark:text-red-400">{actionError}</span>
                  </div>
                )}

                {/* Live Image Preview */}
                <div className="w-full h-40 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-950 relative group/preview">
                  <img
                    src={previewImage}
                    alt="Product preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end p-4">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-white/80" />
                      <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider">
                        Auto-assigned by category
                      </span>
                    </div>
                  </div>
                </div>

                {/* Product Name */}
                <Input
                  label="Product Name"
                  name="name"
                  placeholder="e.g. Organic Strawberries 250g"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={errors.name}
                  required
                />

                {/* Price & Stock Row */}
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Price (₹)"
                    name="price"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 49"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    error={errors.price}
                    required
                  />
                  <Input
                    label="Stock Level"
                    name="stock"
                    type="number"
                    placeholder="e.g. 50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    error={errors.stock}
                    required
                  />
                </div>

                {/* Category & Status Row */}
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="Category"
                    name="category"
                    options={categories}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    error={errors.category}
                  />
                  <Select
                    label="Visibility"
                    name="status"
                    options={[
                      { value: "active", label: "✅ Active (Live)" },
                      { value: "draft", label: "📝 Draft (Hidden)" },
                    ]}
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "active" | "draft")}
                    error={errors.status}
                  />
                </div>

                {/* Description */}
                <div className="w-full flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Product Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    placeholder="Describe the product quality, weight, sources, etc..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border ${
                      errors.description
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : "border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20"
                    } rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 transition-all duration-200 resize-none`}
                    required
                  />
                  {errors.description && (
                    <p className="text-xs font-medium text-red-500 mt-0.5">{errors.description}</p>
                  )}
                </div>

                {/* Live Preview Card */}
                {name && (
                  <div className="mt-2 p-4 bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Preview</span>
                    <div className="flex items-center gap-3">
                      <img
                        src={previewImage}
                        alt="Preview"
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">{name || "Product Name"}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          {price && <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">₹{price}</span>}
                          <span className="text-[10px] font-semibold text-slate-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-100 dark:border-slate-800">{category}</span>
                          <Badge variant={status === "active" ? "success" : "neutral"} >{status}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer with Submit Button */}
              <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 shrink-0 flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={handleCloseDrawer}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-[2]"
                  isLoading={isSaving}
                >
                  {editingProduct ? "Save Changes" : "Publish Product"}
                </Button>
              </div>
            </fetcher.Form>
          </div>
        </div>
      )}
    </div>
  );
}
