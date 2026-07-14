import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.orders";
import { requireVendor } from "../utils/session.server";
import { mockApi, type Order, type DeliveryPartner } from "../api/mock";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Select } from "../components/ui/select";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Modal } from "../components/ui/modal";
import { useState, useMemo } from "react";
import { ShoppingCart, User, Calendar, Check, ArrowRight, XCircle, Truck, MapPin, Search } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const vendor = await requireVendor(request);
  const orders = await mockApi.getOrders(vendor.vendorId);
  const deliveryPartners = await mockApi.getDeliveryPartners();
  return { orders, vendor, deliveryPartners };
}

export async function action({ request }: Route.ActionArgs) {
  const vendor = await requireVendor(request);
  const formData = await request.formData();
  const orderId = formData.get("orderId")?.toString();
  const status = formData.get("status")?.toString() as Order["status"];
  const deliveryPartner = formData.get("deliveryPartner")?.toString();
  const trackingId = formData.get("trackingId")?.toString();

  if (!orderId || !status) {
    return { error: "Missing required fields" };
  }

  try {
    await mockApi.updateOrderStatus(vendor.vendorId, orderId, status);
    if (status === "Shipped" && deliveryPartner && trackingId) {
      await mockApi.addOrderDeliveryInfo(orderId, deliveryPartner, trackingId);
    }
    return { success: true };
  } catch (e: any) {
    return { error: e.message || "Failed to update order" };
  }
}

export default function VendorOrders() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: orders, refetch } = useQuery({
    queryKey: ["vendorOrdersList", initialData.vendor.vendorId],
    queryFn: () => mockApi.getOrders(initialData.vendor.vendorId),
    initialData: initialData.orders,
  });

  const [statusFilter, setStatusFilter] = useState<"All" | Order["status"]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Shipping Modal state
  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [courier, setCourier] = useState(initialData.deliveryPartners[0]?.name || "");
  const [trackingNo, setTrackingNo] = useState("");

  // Filtering orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = statusFilter === "All" || o.status === statusFilter;
      const matchesSearch = o.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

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
      minute: "2-digit",
    });
  };

  // Open shipping info dialog
  const handleOpenShipping = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCourier(initialData.deliveryPartners[0]?.name || "");
    setTrackingNo("TRK-" + Math.floor(100000 + Math.random() * 900000));
    setShippingModalOpen(true);
  };

  // Submit shipping assignment form
  const handleConfirmShipment = () => {
    if (!selectedOrderId || !courier.trim() || !trackingNo.trim()) return;

    fetcher.submit(
      {
        orderId: selectedOrderId,
        status: "Shipped",
        deliveryPartner: courier,
        trackingId: trackingNo
      },
      { method: "post" }
    );

    setShippingModalOpen(false);
    setSelectedOrderId(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title banner */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Orders Processing
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage fulfillment queues, dispatch shipments, assign delivery partners, and track client delivery events.
        </p>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
        <div className="flex bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl gap-1 overflow-x-auto w-full md:w-auto">
          {(["All", "Pending", "Shipped", "Delivered", "Cancelled"] as const).map((status) => {
            const count = status === "All" 
              ? orders.length 
              : orders.filter((o) => o.status === status).length;
            
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  statusFilter === status
                    ? "bg-indigo-650 text-white shadow-sm"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-450"
                }`}
              >
                <span>{status}</span>
                <span className={`text-[9px] px-1.5 py-0.2 rounded-full ${
                  statusFilter === status 
                    ? "bg-white/20 text-white" 
                    : "bg-slate-200/50 dark:bg-slate-700 text-slate-400 dark:text-slate-500"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:max-w-xs shrink-0">
          <Input
            placeholder="Search order ID or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 h-9 text-xs"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-[11px]" />
        </div>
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
              <TableHead>Delivery Info</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-slate-400">
                  No orders found in this queue.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                return (
                  <TableRow key={order.id}>
                    <TableCell>
                      <span className="font-bold text-xs uppercase text-slate-400 block tracking-wide">
                        #{order.id}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-850 dark:text-white text-sm">
                          {order.customerName}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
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
                            {item.quantity}x {item.productName} (₹{item.price.toFixed(2)})
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-850 dark:text-white">
                          {formatCurrency(order.totalAmount)}
                        </span>
                        {order.discountApplied && order.discountApplied > 0 ? (
                          <span className="text-[10px] text-emerald-500 font-bold mt-0.5">
                            Saved ₹{order.discountApplied.toFixed(2)} ({order.couponCode})
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      {order.deliveryPartner ? (
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5 text-indigo-500" />
                            {order.deliveryPartner}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                            ID: {order.trackingId}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Not Dispatched</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {order.status === "Pending" && (
                          <>
                            <Button 
                              type="button" 
                              variant="primary" 
                              size="sm"
                              onClick={() => handleOpenShipping(order.id)}
                            >
                              <span>Assign Partner & Ship</span>
                              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                            </Button>
                            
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
                          </>
                        )}
                        {order.status === "Shipped" && (
                          <fetcher.Form method="post">
                            <input type="hidden" name="orderId" value={order.id} />
                            <input type="hidden" name="status" value="Delivered" />
                            <Button 
                              type="submit" 
                              variant="primary" 
                              size="sm"
                              isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === "Delivered"}
                            >
                              <span>Mark Delivered</span>
                              <Check className="w-3.5 h-3.5 ml-1.5" />
                            </Button>
                          </fetcher.Form>
                        )}
                        {order.status === "Delivered" && (
                          <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg">
                            <Check className="w-4 h-4" /> Complete
                          </span>
                        )}
                        {order.status === "Cancelled" && (
                          <span className="text-xs font-bold text-red-500 flex items-center gap-1 px-3 py-1 bg-red-50 dark:bg-red-950/20 rounded-lg">
                            <XCircle className="w-4 h-4" /> Cancelled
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
            return (
              <Card key={order.id} className="flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs uppercase font-bold text-slate-400 block tracking-wide">#{order.id}</span>
                    <h3 className="font-bold text-slate-850 dark:text-white mt-0.5 flex items-center gap-1 text-sm">
                      <User className="w-4 h-4 text-slate-400" />
                      {order.customerName}
                    </h3>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Line Items</span>
                  <div className="flex flex-col gap-1.5">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="text-xs font-semibold text-slate-655 dark:text-slate-350">
                        {item.quantity}x {item.productName} (₹{item.price.toFixed(2)})
                      </span>
                    ))}
                  </div>
                </div>

                {order.deliveryPartner && (
                  <div className="flex items-center gap-2 text-xs border border-dashed border-indigo-150 dark:border-indigo-950/60 p-2.5 rounded-xl bg-indigo-50/10">
                    <Truck className="w-4 h-4 text-indigo-500" />
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{order.deliveryPartner}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Tracking Code: {order.trackingId}</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center text-xs border-t border-slate-50 dark:border-slate-800/60 pt-3">
                  <div>
                    <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Purchased</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-355">{formatTimestamp(order.orderDate)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block uppercase font-bold tracking-wider text-[9px] mb-0.5">Total Amount</span>
                    <span className="font-black text-slate-800 dark:text-white text-sm">{formatCurrency(order.totalAmount)}</span>
                    {order.discountApplied && order.discountApplied > 0 && (
                      <span className="text-[8px] text-emerald-500 font-bold block mt-0.5">Saved ₹{order.discountApplied.toFixed(2)}</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-50 dark:border-slate-800/60 pt-3 mt-1">
                  {order.status === "Pending" && (
                    <div className="flex gap-2 w-full">
                      <Button 
                        type="button" 
                        variant="primary" 
                        size="sm" 
                        className="w-full text-xs"
                        onClick={() => handleOpenShipping(order.id)}
                      >
                        <span>Assign & Ship</span>
                      </Button>
                      <fetcher.Form method="post" className="w-1/3">
                        <input type="hidden" name="orderId" value={order.id} />
                        <input type="hidden" name="status" value="Cancelled" />
                        <Button 
                          type="submit" 
                          variant="outline" 
                          size="sm" 
                          className="w-full text-red-500 hover:bg-red-50"
                          isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === "Cancelled"}
                        >
                          Cancel
                        </Button>
                      </fetcher.Form>
                    </div>
                  )}
                  {order.status === "Shipped" && (
                    <fetcher.Form method="post" className="w-full">
                      <input type="hidden" name="orderId" value={order.id} />
                      <input type="hidden" name="status" value="Delivered" />
                      <Button 
                        type="submit" 
                        variant="primary" 
                        size="sm" 
                        className="w-full"
                        isLoading={fetcher.state === "submitting" && fetcher.formData?.get("orderId") === order.id && fetcher.formData?.get("status") === "Delivered"}
                      >
                        <span>Confirm Delivery</span>
                      </Button>
                    </fetcher.Form>
                  )}
                  {order.status === "Delivered" && (
                    <span className="text-xs font-bold text-emerald-500 flex items-center justify-center gap-1 w-full py-1.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl">
                      <Check className="w-4 h-4" /> Delivered Complete
                    </span>
                  )}
                  {order.status === "Cancelled" && (
                    <span className="text-xs font-bold text-red-500 flex items-center justify-center gap-1 w-full py-1.5 bg-red-50 dark:bg-red-950/20 rounded-xl">
                      <XCircle className="w-4 h-4" /> Order Cancelled
                    </span>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* ═══ SHIPPING DIALOG MODAL ═══ */}
      <Modal
        isOpen={shippingModalOpen}
        onClose={() => setShippingModalOpen(false)}
        title="Assign Delivery Partner & Dispatch"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShippingModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmShipment} disabled={!trackingNo.trim()}>
              Confirm Dispatch
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <p className="text-xs text-slate-400">
            Select an active courier driver and record the package tracking ID. The customer will see real-time dispatch updates on storefront maps.
          </p>
          
          <Select
            label="Courier Partner"
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            options={initialData.deliveryPartners.map(dp => ({
              value: dp.name,
              label: `${dp.name} (${dp.status})`
            }))}
          />
          
          <Input
            label="Tracking Code / AWB"
            placeholder="e.g. TRK-481903"
            value={trackingNo}
            onChange={(e) => setTrackingNo(e.target.value)}
            required
          />
        </div>
      </Modal>
    </div>
  );
}
