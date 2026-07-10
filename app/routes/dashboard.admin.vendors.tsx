import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.vendors";
import { requireAdmin } from "../../app/utils/session.server";
import { mockApi, type Vendor } from "../../app/api/mock";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../../app/components/ui/table";
import { Badge } from "../../app/components/ui/badge";
import { Button } from "../../app/components/ui/button";
import { Input } from "../../app/components/ui/input";
import { Card } from "../../app/components/ui/card";
import { useState, useMemo } from "react";
import { Search, UserCheck, UserX, AlertTriangle, Calendar, Award } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const vendors = await mockApi.getVendors();
  return { vendors };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const vendorId = formData.get("vendorId")?.toString();
  const newStatus = formData.get("status")?.toString() as Vendor["status"];

  if (!vendorId || !newStatus) {
    return { error: "Missing required fields" };
  }

  await mockApi.updateVendorStatus(vendorId, newStatus);
  return { success: true };
}

export default function AdminVendors() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  
  // 1. TanStack Query
  const { data: vendors } = useQuery({
    queryKey: ["adminVendorsList"],
    queryFn: () => mockApi.getVendors(),
    initialData: initialData.vendors,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | Vendor["status"]>("All");

  // Filtering logic
  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const matchesSearch = 
        v.name.toLowerCase().includes(search.toLowerCase()) || 
        v.email.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || v.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [vendors, search, statusFilter]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(val);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Vendor Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Activate, suspend, and view performance metrics for registered vendors.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
        <div className="w-full sm:max-w-xs relative">
          <Input
            placeholder="Search vendor name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-[15px]" />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto self-start sm:self-center py-1">
          {(["All", "Active", "Pending", "Suspended"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === status
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700/60 dark:text-slate-300"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table view for Desktop, Card view for Mobile */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor Info</TableHead>
              <TableHead>Join Date</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Total Sales</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredVendors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-slate-400">
                  No vendors found matching parameters.
                </TableCell>
              </TableRow>
            ) : (
              filteredVendors.map((vendor) => (
                <TableRow key={vendor.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 dark:text-white text-sm">
                        {vendor.name}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {vendor.email}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {vendor.joinDate}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-semibold">{vendor.totalProducts}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-bold text-slate-800 dark:text-white">
                      {formatCurrency(vendor.totalSales)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={vendor.status === "Active" ? "success" : vendor.status === "Pending" ? "warning" : "danger"}>
                      {vendor.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {vendor.status !== "Active" && (
                        <fetcher.Form method="post">
                          <input type="hidden" name="vendorId" value={vendor.id} />
                          <input type="hidden" name="status" value="Active" />
                          <Button 
                            type="submit" 
                            variant="primary" 
                            size="sm"
                            isLoading={fetcher.state === "submitting" && fetcher.formData?.get("vendorId") === vendor.id && fetcher.formData?.get("status") === "Active"}
                          >
                            Activate
                          </Button>
                        </fetcher.Form>
                      )}
                      {vendor.status === "Active" && (
                        <fetcher.Form method="post">
                          <input type="hidden" name="vendorId" value={vendor.id} />
                          <input type="hidden" name="status" value="Suspended" />
                          <Button 
                            type="submit" 
                            variant="outline" 
                            size="sm" 
                            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                            isLoading={fetcher.state === "submitting" && fetcher.formData?.get("vendorId") === vendor.id && fetcher.formData?.get("status") === "Suspended"}
                          >
                            Suspend
                          </Button>
                        </fetcher.Form>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Cards View for Mobile Devices */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filteredVendors.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-2xl text-center text-slate-400">
            No vendors found matching parameters.
          </div>
        ) : (
          filteredVendors.map((vendor) => (
            <Card key={vendor.id} className="flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">{vendor.name}</h3>
                  <span className="text-xs text-slate-400 block mt-0.5">{vendor.email}</span>
                </div>
                <Badge variant={vendor.status === "Active" ? "success" : vendor.status === "Pending" ? "warning" : "danger"}>
                  {vendor.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3.5 border-t border-b border-slate-50 dark:border-slate-800/60 py-3 text-xs">
                <div>
                  <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Joined</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{vendor.joinDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Products</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{vendor.totalProducts}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Total Sales</span>
                  <span className="font-bold text-slate-800 dark:text-white text-sm">{formatCurrency(vendor.totalSales)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                {vendor.status !== "Active" && (
                  <fetcher.Form method="post" className="w-full">
                    <input type="hidden" name="vendorId" value={vendor.id} />
                    <input type="hidden" name="status" value="Active" />
                    <Button 
                      type="submit" 
                      variant="primary" 
                      size="sm" 
                      className="w-full"
                      isLoading={fetcher.state === "submitting" && fetcher.formData?.get("vendorId") === vendor.id && fetcher.formData?.get("status") === "Active"}
                    >
                      Activate Vendor
                    </Button>
                  </fetcher.Form>
                )}
                {vendor.status === "Active" && (
                  <fetcher.Form method="post" className="w-full">
                    <input type="hidden" name="vendorId" value={vendor.id} />
                    <input type="hidden" name="status" value="Suspended" />
                    <Button 
                      type="submit" 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-red-500 hover:text-red-600 dark:hover:bg-red-950/20"
                      isLoading={fetcher.state === "submitting" && fetcher.formData?.get("vendorId") === vendor.id && fetcher.formData?.get("status") === "Suspended"}
                    >
                      Suspend Vendor
                    </Button>
                  </fetcher.Form>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
