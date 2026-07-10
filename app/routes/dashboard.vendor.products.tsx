import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.products";
import { requireVendor } from "../utils/session.server";
import { mockApi, type Product } from "../api/mock";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Modal } from "../components/ui/modal";
import { Select } from "../components/ui/select";
import { useState, useEffect } from "react";
import { z } from "zod";
import { Plus, Edit2, Trash2, Search, Package, AlertCircle } from "lucide-react";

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
  
  // 1. TanStack Query
  const { data: products } = useQuery({
    queryKey: ["vendorProductsList", initialData.vendor.vendorId],
    queryFn: () => mockApi.getProducts(initialData.vendor.vendorId),
    initialData: initialData.products,
  });

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [status, setStatus] = useState<"active" | "draft">("active");
  const [description, setDescription] = useState("");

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
      setName("");
      setPrice("");
      setStock("");
      setCategory("Vegetables");
      setStatus("active");
      setDescription("");
    }
  }, [editingProduct, modalOpen]);

  // Close modal on action success
  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && (fetcher.data as any).success) {
      setModalOpen(false);
      setEditingProduct(null);
    }
  }, [fetcher.state, fetcher.data]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setModalOpen(true);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const errors = (fetcher.data as any)?.errors || {};
  const isSaving = fetcher.state === "submitting" && fetcher.formData?.get("intent") !== "delete";

  const categories = [
    { value: "Vegetables", label: "Vegetables" },
    { value: "Fruits", label: "Fruits" },
    { value: "Dairy", label: "Dairy" },
    { value: "Bakery", label: "Bakery" },
    { value: "Groceries", label: "Groceries" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Product Catalog
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, update, and manage products visible to the public.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenAdd}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Product
        </Button>
      </div>

      {/* Search Filter */}
      <div className="flex bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm relative w-full sm:max-w-xs">
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-7.5 top-[25px]" />
      </div>

      {/* Catalog Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Inventory</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-400">
                  <Package className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                  <p className="font-semibold text-sm">No products in catalog</p>
                  <p className="text-xs">Add your first product to start selling!</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 dark:text-white text-sm">{p.name}</span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 max-w-sm truncate mt-0.5">{p.description}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-2 py-1 rounded-md">
                      {p.category}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-bold text-slate-800 dark:text-white">${p.price.toFixed(2)}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm font-semibold ${p.stock < 10 ? "text-red-500 font-bold animate-pulse" : "text-slate-600 dark:text-slate-400"}`}>
                      {p.stock} units
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={p.status === "active" ? "success" : "neutral"}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(p)}>
                        <Edit2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      </Button>
                      <fetcher.Form method="post">
                        <input type="hidden" name="productId" value={p.id} />
                        <input type="hidden" name="intent" value="delete" />
                        <Button 
                          type="submit" 
                          variant="ghost" 
                          size="sm"
                          isLoading={fetcher.state === "submitting" && fetcher.formData?.get("productId") === p.id && fetcher.formData?.get("intent") === "delete"}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </fetcher.Form>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit / Add Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? "Modify Product Details" : "Publish New Product"}
        footer={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              form="product-form" 
              variant="primary" 
              isLoading={isSaving}
            >
              {editingProduct ? "Save Changes" : "Publish Product"}
            </Button>
          </div>
        }
      >
        <fetcher.Form id="product-form" method="post" className="flex flex-col gap-4 py-2">
          <input type="hidden" name="intent" value={editingProduct ? "edit" : "create"} />
          {editingProduct && <input type="hidden" name="productId" value={editingProduct.id} />}

          {(fetcher.data as any)?.error && !(fetcher.data as any)?.errors && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 text-xs font-semibold text-red-600 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{(fetcher.data as any).error}</span>
            </div>
          )}

          <Input
            label="Product Name"
            name="name"
            placeholder="e.g. Organic Strawberries 250g"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price ($)"
              name="price"
              type="number"
              step="0.01"
              placeholder="e.g. 4.99"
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
              label="Visibility Status"
              name="status"
              options={[
                { value: "active", label: "Active" },
                { value: "draft", label: "Draft" },
              ]}
              value={status}
              onChange={(e) => setStatus(e.target.value as "active" | "draft")}
              error={errors.status}
            />
          </div>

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
              } rounded-lg text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 transition-all duration-200`}
              required
            />
            {errors.description && (
              <p className="text-xs font-medium text-red-500 mt-0.5">{errors.description}</p>
            )}
          </div>
        </fetcher.Form>
      </Modal>
    </div>
  );
}
