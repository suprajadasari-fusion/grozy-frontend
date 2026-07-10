import { useLoaderData, useActionData, useNavigation } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.settings";
import { requireAdmin } from "../utils/session.server";
import { mockApi } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { useState } from "react";
import { Shield, FileText, Check, Settings, Save, AlertCircle } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const auditLogs = await mockApi.getAuditLogs();
  return { auditLogs };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const commission = formData.get("commission")?.toString();

  // Audit log event
  mockApi.addAuditLog(
    "Update Platform Settings", 
    "admin@grocy.com", 
    `Updated platform commission fee to ${commission}%`
  );

  return { success: true, message: "Settings updated successfully!" };
}

export default function AdminSettings() {
  const initialData = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSaving = navigation.state === "submitting";

  // TanStack Query for Audit Logs
  const { data: auditLogs } = useQuery({
    queryKey: ["adminAuditLogs"],
    queryFn: () => mockApi.getAuditLogs(),
    initialData: initialData.auditLogs,
  });

  const [commissionRate, setCommissionRate] = useState("10");

  const formatTimestamp = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          System Administration
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor administrative operations and modify marketplace fee structures.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Widget */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <CardTitle>Platform Configuration</CardTitle>
            </div>
            <CardDescription>Manage platform fees and system constraints</CardDescription>
          </CardHeader>
          <CardContent>
            <form method="post" className="flex flex-col gap-5">
              <Input
                label="Global Sales Commission (%)"
                type="number"
                name="commission"
                min="1"
                max="50"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                helperText="Percentage deducted from vendor payouts."
              />

              {actionData?.success && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-xs font-semibold text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{actionData.message}</span>
                </div>
              )}

              <Button type="submit" variant="primary" className="w-full" isLoading={isSaving}>
                <Save className="w-4.5 h-4.5 mr-2" />
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Audit Logs Widget */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <CardTitle>Security Audit Logs</CardTitle>
            </div>
            <CardDescription>Chronological ledger of security and config events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden border border-slate-100 dark:border-slate-800/60 rounded-xl">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event / User</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-10 text-slate-400">
                        No audit records found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-800 dark:text-white text-xs">
                              {log.action}
                            </span>
                            <span className="text-[10px] text-slate-400 mt-0.5">
                              {log.user}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-normal block max-w-[280px] truncate-3-lines">
                            {log.details}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[10px] font-semibold text-slate-400 block whitespace-nowrap">
                            {formatTimestamp(log.timestamp)}
                          </span>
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
