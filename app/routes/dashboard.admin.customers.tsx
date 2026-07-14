import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.customers";
import { requireAdmin } from "../utils/session.server";
import { mockApi, type Customer } from "../api/mock";
import { Card } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useState, useMemo } from "react";
import { Search, UserCheck, UserX, Download, Printer, Users } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const customers = await mockApi.getCustomers();
  return { customers };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const customerId = formData.get("customerId")?.toString();

  if (!customerId) {
    return { error: "Missing customer ID" };
  }

  try {
    const updated = await mockApi.toggleCustomerStatus(customerId);
    return { success: true, customer: updated };
  } catch (err: any) {
    return { error: err.message || "Failed to toggle customer status" };
  }
}

export default function AdminCustomers() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: customers, refetch } = useQuery({
    queryKey: ["adminCustomersList"],
    queryFn: () => mockApi.getCustomers(),
    initialData: initialData.customers,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | Customer["status"]>("All");

  // Filtering
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch = 
        c.name.toLowerCase().includes(search.toLowerCase()) || 
        c.email.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);
  };

  const handleExportCSV = () => {
    const headers = "Customer ID,Full Name,Email Address,Join Date,Total Orders,Total Spent (₹),Status\n";
    const rows = customers.map(c => {
      return `"${c.id}","${c.name}","${c.email}","${c.joinDate}",${c.totalOrders},${c.totalSpent},"${c.status}"`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `grozy_customers_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 print:p-0">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Customer Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            View active user profiles, track aggregate spend margins, and configure customer account blocks.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-1.5" /> Export Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1.5" /> Print list
          </Button>
        </div>
      </div>

      <div className="hidden print:block border-b pb-4 mb-4">
        <h1 className="text-2xl font-black">Grozy Marketplace Customer Accounts Ledgers</h1>
        <p className="text-xs text-slate-400">Report Date: {new Date().toLocaleString()}</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm print:hidden">
        <div className="w-full sm:max-w-xs relative">
          <Input
            placeholder="Search customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-[15px]" />
        </div>

        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto py-1">
          {(["All", "Active", "Blocked"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === status
                  ? "bg-indigo-650 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-650 dark:bg-slate-800 dark:hover:bg-slate-700/60 dark:text-slate-300"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer Profile</TableHead>
              <TableHead>Join Date</TableHead>
              <TableHead>Total Orders</TableHead>
              <TableHead>Lifetime Spend</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right print:hidden">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-slate-405">
                  No customers found matching queries.
                </TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((cust) => (
                <TableRow key={cust.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {cust.name.substring(0, 2)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-white text-sm">{cust.name}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">{cust.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-slate-500">{cust.joinDate}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-350">{cust.totalOrders} checkouts</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-bold text-slate-800 dark:text-white">{formatCurrency(cust.totalSpent)}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={cust.status === "Active" ? "success" : "danger"}>
                      {cust.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right print:hidden">
                    <fetcher.Form method="post">
                      <input type="hidden" name="customerId" value={cust.id} />
                      <Button
                        type="submit"
                        variant={cust.status === "Active" ? "outline" : "primary"}
                        size="sm"
                        className={cust.status === "Active" ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20" : "bg-emerald-600 hover:bg-emerald-500"}
                        isLoading={fetcher.state === "submitting" && fetcher.formData?.get("customerId") === cust.id}
                      >
                        {cust.status === "Active" ? (
                          <>
                            <UserX className="w-3.5 h-3.5 mr-1" /> Block User
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5 mr-1" /> Unblock User
                          </>
                        )}
                      </Button>
                    </fetcher.Form>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
