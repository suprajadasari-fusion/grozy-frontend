import { useLoaderData, useFetcher } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.roles";
import { requireAdmin } from "../utils/session.server";
import { mockApi } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { useState, useEffect } from "react";
import { Shield, Key, Check, Save, UserSquare2, RefreshCw } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const matrix = await mockApi.getRolesPermissions();
  return { matrix };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const role = formData.get("role")?.toString();
  const permissionsJson = formData.get("permissions")?.toString();

  if (!role || !permissionsJson) {
    return { error: "Missing parameters" };
  }

  try {
    const permissions = JSON.parse(permissionsJson) as string[];
    await mockApi.updateRolePermissions(role, permissions);
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to update role permissions matrix" };
  }
}

export default function AdminRoles() {
  const initialData = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  // 1. TanStack Query
  const { data: matrix, refetch } = useQuery({
    queryKey: ["adminRolesPermissionsMatrix"],
    queryFn: () => mockApi.getRolesPermissions(),
    initialData: initialData.matrix,
  });

  const [selectedRole, setSelectedRole] = useState("super_admin");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // All available permissions in the system
  const availablePermissions = [
    { key: "view_vendors", label: "View Vendors Overview List" },
    { key: "manage_vendors", label: "Approve / Suspend Vendors Status" },
    { key: "view_customers", label: "View Customer Profile Spendings" },
    { key: "manage_customers", label: "Apply Block Access on Customers" },
    { key: "manage_banners", label: "Create / Remove Home Promo Banners" },
    { key: "manage_coupons", label: "Create / Delete checkout coupon codes" },
    { key: "view_audit_logs", label: "View configuration audit log trail" },
    { key: "manage_roles", label: "Edit system role permission matrix" },
    { key: "view_products", label: "Browse store products listing" },
    { key: "manage_products", label: "Create / Edit product catalog" },
    { key: "view_orders", label: "Monitor client order fulfillment queues" },
    { key: "manage_orders", label: "Process order shipments & courier routing" },
    { key: "view_analytics", label: "Check vendor gross margin charts" },
    { key: "manage_profile", label: "Edit store contact profile details" }
  ];

  // Sync selected permissions with selected role
  useEffect(() => {
    if (matrix && matrix[selectedRole]) {
      setSelectedPermissions(matrix[selectedRole]);
    }
  }, [selectedRole, matrix]);

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && (fetcher.data as any).success) {
      setSaveSuccess(true);
      refetch();
      const timer = setTimeout(() => setSaveSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [fetcher.state, fetcher.data]);

  const handleCheckboxToggle = (permKey: string) => {
    setSelectedPermissions(prev => {
      if (prev.includes(permKey)) {
        return prev.filter(k => k !== permKey);
      } else {
        return [...prev, permKey];
      }
    });
  };

  const handleSaveMatrix = () => {
    fetcher.submit(
      {
        role: selectedRole,
        permissions: JSON.stringify(selectedPermissions)
      },
      { method: "post" }
    );
  };

  const isSaving = fetcher.state === "submitting";

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Role & Permission Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage configuration policies, review system permissions checklists, and update security role matrices.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Role Selection Sidebar */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserSquare2 className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
              <CardTitle>Marketplace Roles</CardTitle>
            </div>
            <CardDescription>Select a user role to edit its permission policies</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {[
              { id: "super_admin", label: "Super Administrator", desc: "Global system control" },
              { id: "vendor", label: "Storefront Vendor", desc: "Store logistics operator" }
            ].map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedRole(r.id)}
                className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                  selectedRole === r.id
                    ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900"
                    : "bg-white border-slate-100 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800/60 dark:hover:bg-slate-800"
                }`}
              >
                <div>
                  <span className={`text-xs font-bold block ${selectedRole === r.id ? 'text-indigo-600 dark:text-indigo-450' : 'text-slate-800 dark:text-white'}`}>
                    {r.label}
                  </span>
                  <span className="text-[10px] text-slate-450 mt-1 block">{r.desc}</span>
                </div>
                <Shield className={`w-4 h-4 shrink-0 ${selectedRole === r.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Permissions Checklist Card */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row justify-between items-center pb-4 border-b border-slate-50 dark:border-slate-800/80 shrink-0">
            <div>
              <CardTitle>Permissions Matrix Checklist</CardTitle>
              <CardDescription>Grant specific capabilities to the selected role</CardDescription>
            </div>
            <Button
              onClick={handleSaveMatrix}
              variant="primary"
              size="sm"
              isLoading={isSaving}
              className="h-9 px-3"
            >
              <Save className="w-4 h-4 mr-1.5" /> Save Policies
            </Button>
          </CardHeader>
          <CardContent className="pt-6">
            
            {saveSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-105 dark:border-emerald-900 text-xs font-semibold text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Security matrix policies updated successfully!</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availablePermissions.map(p => {
                const checked = selectedPermissions.includes(p.key);
                return (
                  <div
                    key={p.key}
                    onClick={() => handleCheckboxToggle(p.key)}
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all hover:border-slate-300 dark:hover:border-slate-700 ${
                      checked
                        ? "bg-indigo-50/10 border-indigo-200/50 dark:border-indigo-900/40"
                        : "bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-center h-5 mt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}} // Handled by div click
                        className="w-4.5 h-4.5 text-indigo-650 border-slate-205 dark:border-slate-800 rounded focus:ring-indigo-500/20 focus:ring-4 cursor-pointer"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className={`text-xs font-bold block ${checked ? 'text-slate-850 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                        {p.label}
                      </span>
                      <span className="text-[9px] text-slate-400 font-semibold block font-mono mt-0.5">{p.key}</span>
                    </div>
                  </div>
                );
              })}
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
