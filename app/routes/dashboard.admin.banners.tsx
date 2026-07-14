import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.banners";
import { requireAdmin } from "../utils/session.server";
import { mockApi, type Banner } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { useState, useEffect } from "react";
import { Plus, Trash2, Image as ImageIcon, Save, CheckCircle, AlertCircle } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const banners = await mockApi.getBanners();
  return { banners };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();

  if (intent === "delete") {
    const bannerId = formData.get("bannerId")?.toString();
    if (!bannerId) return { error: "Missing banner ID" };
    try {
      await mockApi.deleteBanner(bannerId);
      return { success: true };
    } catch (e: any) {
      return { error: e.message || "Failed to delete banner" };
    }
  }

  // Create banner
  const title = formData.get("title")?.toString();
  const desc = formData.get("desc")?.toString();
  const discount = formData.get("discount")?.toString();
  const color = formData.get("color")?.toString() || "from-orange-500 to-amber-500";

  if (!title || !desc || !discount) {
    return { error: "Missing required banner fields" };
  }

  try {
    await mockApi.createBanner({
      title,
      desc,
      discount,
      color,
      status: 'Active'
    });
    return { success: true };
  } catch (e: any) {
    return { error: e.message || "Failed to create banner" };
  }
}

export default function AdminBanners() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: banners, refetch } = useQuery({
    queryKey: ["adminBannersList"],
    queryFn: () => mockApi.getBanners(),
    initialData: initialData.banners,
  });

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [discount, setDiscount] = useState("");
  const [color, setColor] = useState("from-orange-500 to-amber-500");

  const colors = [
    { value: "from-orange-500 to-amber-500", label: "🔥 Hot Orange (Orange-to-Amber)" },
    { value: "from-emerald-500 to-teal-500", label: "🌿 Farm Fresh (Emerald-to-Teal)" },
    { value: "from-purple-600 to-indigo-500", label: "⚡ Fast Delivery (Purple-to-Indigo)" },
    { value: "from-pink-500 to-rose-500", label: "💖 Special Deals (Pink-to-Rose)" },
    { value: "from-blue-600 to-cyan-500", label: "❄️ Cold Storage (Blue-to-Cyan)" }
  ];

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && (fetcher.data as any).success) {
      setTitle("");
      setDesc("");
      setDiscount("");
      setColor("from-orange-500 to-amber-500");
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
          Promo Banner Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure slide marketing banners displayed on client application home pages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Editor Form Card */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
              <CardTitle>Create Slide Ads</CardTitle>
            </div>
            <CardDescription>Assemble a new storefront slider banner card</CardDescription>
          </CardHeader>
          <CardContent>
            <fetcher.Form method="post" className="flex flex-col gap-4">
              <Input
                label="Ad Campaign Title"
                placeholder="e.g. FREE DELIVERY on dairy!"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              
              <Input
                label="Tagline Description"
                placeholder="e.g. Valid on checkouts above ₹149"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                required
              />

              <Input
                label="Badge Discount Overlay Text"
                placeholder="e.g. 50% OFF / BOGO / 10 MINS"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                required
              />

              <Select
                label="Background Gradient Palette"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                options={colors}
              />

              {/* Real-time Banner Preview block */}
              <div className="mt-2 flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Live Card Render Preview</span>
                <div className={`w-full p-4 rounded-2xl bg-gradient-to-r ${color} text-white shadow-md flex flex-col justify-between h-28`}>
                  <div className="min-w-0">
                    <span className="text-[8px] font-black bg-white/20 border border-white/20 px-1.5 py-0.5 rounded-full uppercase self-start">
                      {discount || "PREVIEW"}
                    </span>
                    <h4 className="text-xs font-black truncate mt-1.5">{title || "Your Banner Title"}</h4>
                    <p className="text-[10px] text-white/80 truncate font-semibold mt-0.5">{desc || "Your Banner Tagline"}</p>
                  </div>
                </div>
              </div>

              {actionError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/60 rounded-xl text-xs text-red-500 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isSaving}>
                <Save className="w-4.5 h-4.5 mr-2" />
                Publish Banner
              </Button>
            </fetcher.Form>
          </CardContent>
        </Card>

        {/* Banners List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <CardTitle>Active Slide Banners</CardTitle>
            </div>
            <CardDescription>Live slide carousels on buyer apps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden border border-slate-100 dark:border-slate-800 rounded-xl">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ad Banner Card</TableHead>
                    <TableHead>Theme Color</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {banners.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                        No published banners. Add one using the editor.
                      </TableCell>
                    </TableRow>
                  ) : (
                    banners.map((banner) => (
                      <TableRow key={banner.id}>
                        <TableCell>
                          <div className="flex flex-col gap-1 max-w-[280px]">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 font-bold px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-900/40">
                                {banner.discount}
                              </span>
                              <span className="font-bold text-slate-850 dark:text-white text-xs truncate">{banner.title}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 truncate">{banner.desc}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <div className={`w-6 h-4 rounded bg-gradient-to-r ${banner.color} border border-white/20`} />
                            <span className="text-[10px] font-semibold text-slate-500 font-sans truncate max-w-[120px]">{banner.color}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="success">Active</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <fetcher.Form method="post">
                            <input type="hidden" name="bannerId" value={banner.id} />
                            <input type="hidden" name="intent" value="delete" />
                            <Button
                              type="submit"
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                              isLoading={fetcher.state === "submitting" && fetcher.formData?.get("bannerId") === banner.id}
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
