import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.vendor.profile";
import { requireVendor } from "../utils/session.server";
import { mockApi, type Vendor } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useState, useEffect } from "react";
import { Save, Check, Store, Info, Phone, MapPin, Clock, Truck, ShieldAlert } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const vendorInfo = await requireVendor(request);
  const vendors = await mockApi.getVendors();
  const vendor = vendors.find(v => v.id === vendorInfo.vendorId);
  if (!vendor) throw new Error("Vendor details not found");
  return { vendor };
}

export async function action({ request }: Route.ActionArgs) {
  const vendorInfo = await requireVendor(request);
  const formData = await request.formData();
  
  const name = formData.get("name")?.toString();
  const description = formData.get("description")?.toString();
  const phone = formData.get("phone")?.toString();
  const address = formData.get("address")?.toString();
  const hours = formData.get("hours")?.toString();
  const radius = Number(formData.get("radius") || 0);
  const fee = Number(formData.get("fee") || 0);

  if (!name) {
    return { error: "Store Name is required" };
  }

  try {
    const updated = await mockApi.updateVendorProfile(vendorInfo.vendorId, {
      name,
      description,
      phone,
      address,
      hours,
      radius,
      fee
    });
    return { success: true, vendor: updated };
  } catch (err: any) {
    return { error: err.message || "Failed to save profile changes" };
  }
}

export default function VendorProfile() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: vendor, refetch } = useQuery({
    queryKey: ["vendorProfileDetails", initialData.vendor.id],
    queryFn: async () => {
      const list = await mockApi.getVendors();
      return list.find(v => v.id === initialData.vendor.id)!;
    },
    initialData: initialData.vendor,
  });

  const [name, setName] = useState(vendor.name || "");
  const [description, setDescription] = useState(vendor.description || "Fresh farm products and organic items delivered locally.");
  const [phone, setPhone] = useState(vendor.phone || "+91 99887 76655");
  const [address, setAddress] = useState(vendor.address || "12, Farm Lane, Green Valley, Pune");
  const [hours, setHours] = useState(vendor.hours || "08:00 AM - 09:00 PM");
  const [radius, setRadius] = useState(vendor.radius?.toString() || "8");
  const [fee, setFee] = useState(vendor.fee?.toString() || "20");

  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data) {
      const data = fetcher.data as any;
      if (data.success) {
        setSaveSuccess(true);
        refetch();
        const timer = setTimeout(() => setSaveSuccess(false), 4000);
        return () => clearTimeout(timer);
      }
    }
  }, [fetcher.state, fetcher.data]);

  const isSaving = fetcher.state === "submitting";
  const actionError = (fetcher.data as any)?.error;

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Storefront Profile Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Modify your merchant metadata, delivery range boundaries, and operating hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Form Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
              <CardTitle>Merchant Information</CardTitle>
            </div>
            <CardDescription>Edit store details displayed on buyer receipt cards</CardDescription>
          </CardHeader>
          <CardContent>
            <fetcher.Form method="post" className="flex flex-col gap-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Store Name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                
                <div className="w-full flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Store Contact Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={vendor.email}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-205 dark:border-slate-800 rounded-lg text-sm text-slate-400 focus:outline-none cursor-not-allowed"
                  />
                  <p className="text-[10px] text-slate-400">Merchant login email cannot be changed.</p>
                </div>
              </div>

              <div className="w-full flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Store Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20 focus:ring-4 focus:outline-none rounded-lg text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 transition-all duration-200"
                  placeholder="Tell customers about your store offerings..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Contact Phone"
                  name="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Input
                  label="Business Hours"
                  name="hours"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  helperText="e.g. 09:00 AM - 10:00 PM"
                />
              </div>

              <Input
                label="Physical Store Address"
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                <Input
                  label="Maximum Delivery Radius (km)"
                  name="radius"
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  helperText="Service boundary range limits."
                />
                <Input
                  label="Delivery Surcharge Fee (₹)"
                  name="fee"
                  type="number"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  helperText="Charged to customer if outside free zone."
                />
              </div>

              {actionError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/60 rounded-xl text-xs text-red-500 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>{actionError}</span>
                </div>
              )}

              {saveSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-xs font-semibold text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Profile variables updated successfully!</span>
                </div>
              )}

              <Button type="submit" variant="primary" className="w-fit self-end mt-4" isLoading={isSaving}>
                <Save className="w-4.5 h-4.5 mr-2" />
                Save Changes
              </Button>
            </fetcher.Form>
          </CardContent>
        </Card>

        {/* Info card overview */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Logistics Overview</CardTitle>
            <CardDescription>Live stats for delivery partners</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50">
              <Phone className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-450 block uppercase tracking-wider">Store Hotline</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mt-1">{phone}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50">
              <MapPin className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-450 block uppercase tracking-wider">Location Address</span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mt-1 leading-relaxed">{address}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50">
              <Clock className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-455 block uppercase tracking-wider">Service Hours</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mt-1">{hours}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50">
              <Truck className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-455 block uppercase tracking-wider">Logistics parameters</span>
                <span className="text-xs font-medium text-slate-550 dark:text-slate-400 block mt-1">
                  Covers up to {radius} km delivery radius with a baseline ₹{fee} dispatch charge.
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
