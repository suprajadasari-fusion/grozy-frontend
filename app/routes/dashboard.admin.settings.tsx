import { useLoaderData, useActionData, useNavigation } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard.admin.settings";
import { requireAdmin } from "../utils/session.server";
import { mockApi } from "../api/mock";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Button } from "../components/ui/button";
import { useState, useMemo } from "react";
import { Shield, FileText, Check, Settings, Save, AlertCircle, Search, Download, Trash2 } from "lucide-react";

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
    "admin@grozy.com", 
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
  const { data: auditLogs, refetch } = useQuery({
    queryKey: ["adminAuditLogs"],
    queryFn: () => mockApi.getAuditLogs(),
    initialData: initialData.auditLogs,
  });

  const [commissionRate, setCommissionRate] = useState("10");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("latest");

  const formatTimestamp = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  // Extract unique action types for filter options
  const uniqueActions = useMemo(() => {
    const set = new Set<string>();
    auditLogs.forEach(l => set.add(l.action));
    return ["All", ...Array.from(set)];
  }, [auditLogs]);

  // Filtering and sorting logic
  const filteredLogs = useMemo(() => {
    let result = auditLogs.filter(log => {
      const matchesSearch = 
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.user.toLowerCase().includes(search.toLowerCase()) ||
        log.details.toLowerCase().includes(search.toLowerCase());
      
      const matchesAction = actionFilter === "All" || log.action === actionFilter;
      return matchesSearch && matchesAction;
    });

    if (sortOrder === "latest") {
      result.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    } else {
      result.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    }

    return result;
  }, [auditLogs, search, actionFilter, sortOrder]);

  const handleExportCSV = () => {
    const headers = "Log ID,Event Action,Authorized User,Timestamp,Details\n";
    const rows = filteredLogs.map(l => {
      return `"${l.id}","${l.action}","${l.user}","${l.timestamp}","${l.details.replace(/"/g, '""')}"`;
    }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `grozy_security_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          System Administration
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor administrative security logs, filter audit records, and modify platform commission structures.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Settings Widget */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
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
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-xs font-semibold text-emerald-605 dark:text-emerald-400 rounded-xl flex items-center gap-2">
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
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-50 dark:border-slate-800/80 gap-3 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <CardTitle>Security Audit Logs</CardTitle>
              </div>
              <CardDescription>Chronological ledger of security and config events</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="h-8.5 text-xs font-bold font-sans">
              <Download className="w-4 h-4 mr-1.5" /> Export Logs
            </Button>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col gap-4">
            
            {/* Filter Logs Panel */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-slate-50 dark:bg-slate-950/20 p-3.5 border border-slate-100 dark:border-slate-800/60 rounded-xl">
              <div className="relative">
                <Input
                  placeholder="Search user, action, details..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-8.5 text-xs py-1"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-[11px]" />
              </div>
              
              <Select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                options={uniqueActions.map(action => ({ value: action, label: action === "All" ? "Filter by Event" : action }))}
                className="h-8.5 text-xs py-1"
              />

              <Select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                options={[
                  { value: "latest", label: "Sort: Latest First" },
                  { value: "oldest", label: "Sort: Oldest First" }
                ]}
                className="h-8.5 text-xs py-1"
              />
            </div>

            {/* Logs Table */}
            <div className="overflow-hidden border border-slate-100 dark:border-slate-800 rounded-xl">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event / User</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-10 text-slate-400">
                        No audit records found matching parameters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-850 dark:text-white text-xs">
                              {log.action}
                            </span>
                            <span className="text-[10px] text-slate-400 mt-0.5 font-medium">
                              {log.user}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-normal block max-w-[280px] leading-relaxed">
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
