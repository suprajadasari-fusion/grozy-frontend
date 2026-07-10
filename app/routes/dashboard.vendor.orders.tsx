import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.orders";
import { requireVendor } from "../utils/session.server";
import { mockApi, type Order } from "../api/mock";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Select } from "../components/ui/select";
import { Card } from "../components/ui/card";
import { useState, useMemo } from "react";
import { ShoppingCart, User, Calendar, Check, ArrowRight, XCircle } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const vendor = await requireVendor(request);
  const orders = await mockApi.getOrders(vendor.vendorId);
  return { orders, vendor };
}

export async function action({ request }: Route.ActionArgs) {
  const vendor = await requireVendor(request);
  const formData = await request.formData();
  const orderId = formData.get("orderId")?.toString();
  const status = formData.get("status")?.toString() as Order["status"];

  if (!orderId || !status) {
    return { error: "Missing required fields" };
  }

  try {
    await mockApi.updateOrderStatus(vendor.vendorId, orderId, status);
    return { success: true };
  } catch (e: any) {
    return { error: e.message || "Failed to update order" };
  }
}

export default function VendorOrders() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: orders } = useQuery({
    queryKey: ["vendorOrdersList", initialData.vendor.vendorId],
    queryFn: () => mockApi.getOrders(initialData.vendor.vendorId),
    initialData: initialData.orders,
  });

  const [statusFilter, setStatusFilter] = useState<"All" | Order["status"]>("All");

  // Filtering orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      return statusFilter === "All" || o.status === statusFilter;
    });
  }, [orders, statusFilter]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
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
      minute: "2-digit",
    });
  };

  const getNextStatusAction = (order: Order) => {
    if (order.status === "Pending") {
      return { label: "Ship Order", nextStatus: "Shipped" };
    }
    if (order.status === "Shipped") {
      return { label: "Deliver Order", nextStatus: "Delivered" };
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title banner */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Orders Processing
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage fulfillment queues, dispatch shipments, and track client delivery events.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-x-auto gap-1.5 self-start py-2.5">
        {(["All", "Pending", "Shipped", "Delivered", "Cancelled"] as const).map((status) => {
          const count = status === "All" 
            ? orders.length 
            : orders.filter((o) => o.status === status).length;
          
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                statusFilter === status
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700/60 dark:text-slate-300"
              }`}
            >
              <span>{status}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                statusFilter === status 
                  ? "bg-white/20 text-white" 
                  : "bg-slate-200/60 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List View - Desktop */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm overflow-hidden animate-fade-in">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Line Items</TableHead>
              <TableHead>Total Price</TableHead>
              <TableHead>Fulfillment</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-slate-400">
                  No orders found in this queue.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const nextAction = getNextStatusAction(order);
                
                return (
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
                        <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                          {order.customerEmail}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          {formatTimestamp(order.orderDate)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 max-w-[250px]">
                        {order.items.map((item, idx) => (
                          <span key={idx} className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                            {item.quantity}x {item.productName} (${item.price.toFixed(2)})
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-bold text-slate-800 dark:text-white">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {nextAction && (
                          <fetcher.Form method="post">
                            <input type="hidden" name="orderId" value={order.id} />
                            <input type="hidden" name="status" value={nextAction.nextStatus} />
                            <Button 
                              type="submit" 
                              variant="primary" 
                              size="sm"
                              isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === nextAction.nextStatus}
                            >
                              <span>{nextAction.label}</span>
                              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                            </Button>
                          </fetcher.Form>
                        )}
                        {order.status === "Pending" && (
                          <fetcher.Form method="post">
                            <input type="hidden" name="orderId" value={order.id} />
                            <input type="hidden" name="status" value="Cancelled" />
                            <Button 
                              type="submit" 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                              isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === "Cancelled"}
                            >
                              Cancel
                            </Button>
                          </fetcher.Form>
                        )}
                        {order.status === "Delivered" && (
                          <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg">
                            <Check className="w-4.5 h-4.5" /> Complete
                          </span>
                        )}
                        {order.status === "Cancelled" && (
                          <span className="text-xs font-bold text-red-500 flex items-center gap-1 px-3 py-1 bg-red-50 dark:bg-red-950/20 rounded-lg">
                            <XCircle className="w-4.5 h-4.5" /> Cancelled
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Orders List View - Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filteredOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-2xl text-center text-slate-400">
            No orders found in this queue.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const nextAction = getNextStatusAction(order);
            
            return (
              <Card key={order.id} className="flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs uppercase font-bold text-slate-400 block tracking-wide">#{order.id}</span>
                    <h3 className="font-bold text-slate-800 dark:text-white mt-0.5 flex items-center gap-1">
                      <User className="w-4 h-4 text-slate-400" />
                      {order.customerName}
                    </h3>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Line Items</span>
                  <div className="flex flex-col gap-1.5">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="text-xs font-semibold text-slate-600 dark:text-slate-350">
                        {item.quantity}x {item.productName} (${item.price.toFixed(2)})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs border-t border-slate-50 dark:border-slate-800/60 pt-3">
                  <div>
                    <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Purchased</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">{formatTimestamp(order.orderDate)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Total Amount</span>
                    <span className="font-black text-slate-800 dark:text-white text-sm">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-50 dark:border-slate-800/60 pt-3 mt-1">
                  {nextAction && (
                    <fetcher.Form method="post" className="w-full">
                      <input type="hidden" name="orderId" value={order.id} />
                      <input type="hidden" name="status" value={nextAction.nextStatus} />
                      <Button 
                        type="submit" 
                        variant="primary" 
                        size="sm" 
                        className="w-full"
                        isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === nextAction.nextStatus}
                      >
                        <span>{nextAction.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                      </Button>
                    </fetcher.Form>
                  )}
                  {order.status === "Pending" && (
                    <fetcher.Form method="post" className="w-full">
                      <input type="hidden" name="orderId" value={order.id} />
                      <input type="hidden" name="status" value="Cancelled" />
                      <Button 
                        type="submit" 
                        variant="outline" 
                        size="sm" 
                        className="w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === "Cancelled"}
                      >
                        Cancel Order
                      </Button>
                    </fetcher.Form>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
