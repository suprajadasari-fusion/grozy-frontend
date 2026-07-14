import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.coupons";
import { requireAdmin } from "../utils/session.server";
import { mockApi, type Coupon } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { useState, useEffect } from "react";
import { Plus, Trash2, Ticket, Save, CheckCircle, AlertCircle } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const coupons = await mockApi.getCoupons();
  return { coupons };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();

  if (intent === "delete") {
    const couponId = formData.get("couponId")?.toString();
    if (!couponId) return { error: "Missing coupon ID" };
    try {
      await mockApi.deleteCoupon(couponId);
      return { success: true };
    } catch (e: any) {
      return { error: e.message || "Failed to delete coupon" };
    }
  }

  // Create Coupon
  const code = formData.get("code")?.toString();
  const discountPercent = Number(formData.get("discountPercent") || 0);
  const minOrderValue = Number(formData.get("minOrderValue") || 0);
  const status = formData.get("status")?.toString() as Coupon['status'];

  if (!code || isNaN(discountPercent) || discountPercent <= 0 || isNaN(minOrderValue)) {
    return { error: "Invalid coupon form parameters" };
  }

  try {
    await mockApi.createCoupon({
      code,
      discountPercent,
      minOrderValue,
      status: status || "Active"
    });
    return { success: true };
  } catch (e: any) {
    return { error: e.message || "Failed to create coupon code" };
  }
}

export default function AdminCoupons() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: coupons, refetch } = useQuery({
    queryKey: ["adminCouponsList"],
    queryFn: () => mockApi.getCoupons(),
    initialData: initialData.coupons,
  });

  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [minOrderValue, setMinOrderValue] = useState("");
  const [status, setStatus] = useState<"Active" | "Expired">("Active");

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && (fetcher.data as any).success) {
      setCode("");
      setDiscountPercent("");
      setMinOrderValue("");
      setStatus("Active");
      refetch();
    }
  }, [fetcher.state, fetcher.data]);

  const isSaving = fetcher.state === "submitting" && fetcher.formData?.get("intent") !== "delete";
  const actionError = (fetcher.data as any)?.error;

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Coupon Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Create promotional voucher discount codes, set minimum order criteria, and monitor campaign activations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Create Form Card */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
              <CardTitle>Create Coupon Code</CardTitle>
            </div>
            <CardDescription>Generate new discount campaigns</CardDescription>
          </CardHeader>
          <CardContent>
            <fetcher.Form method="post" className="flex flex-col gap-4">
              <Input
                label="Promo Code Word"
                placeholder="e.g. SAVINGS25"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                helperText="Characters automatically capitalized on save."
              />
              
              <Input
                label="Discount Percentage (%)"
                placeholder="e.g. 20"
                type="number"
                min="1"
                max="99"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                required
              />

              <Input
                label="Minimum Order Subtotal (₹)"
                placeholder="e.g. 199"
                type="number"
                min="0"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                required
                helperText="Min item value before coupon triggers."
              />

              <Select
                label="Initial Voucher Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                options={[
                  { value: "Active", label: "Active (Available for checkout)" },
                  { value: "Expired", label: "Expired (Deactivated)" }
                ]}
              />

              {actionError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/60 rounded-xl text-xs text-red-500 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isSaving}>
                <Save className="w-4.5 h-4.5 mr-2" />
                Activate Promo Code
              </Button>
            </fetcher.Form>
          </CardContent>
        </Card>

        {/* Coupons List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
              <CardTitle>Promo Discount Campaigns</CardTitle>
            </div>
            <CardDescription>Coupons database used by buyers checkout tickets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden border border-slate-100 dark:border-slate-800 rounded-xl">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Voucher Details</TableHead>
                    <TableHead>Discount Value</TableHead>
                    <TableHead>Min Order Bound</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                        No coupon campaigns found. Create one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    coupons.map((coupon) => (
                      <TableRow key={coupon.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 flex items-center justify-center shrink-0">
                              <Ticket className="w-3.5 h-3.5" />
                            </span>
                            <span className="font-extrabold text-slate-855 dark:text-white text-xs font-mono tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border dark:border-slate-700">
                              {coupon.code}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-bold text-slate-800 dark:text-white">{coupon.discountPercent}% OFF</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-semibold text-slate-500">₹{coupon.minOrderValue}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={coupon.status === "Active" ? "success" : "neutral"}>
                            {coupon.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <fetcher.Form method="post">
                            <input type="hidden" name="couponId" value={coupon.id} />
                            <input type="hidden" name="intent" value="delete" />
                            <Button
                              type="submit"
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                              isLoading={fetcher.state === "submitting" && fetcher.formData?.get("couponId") === coupon.id}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </fetcher.Form>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
