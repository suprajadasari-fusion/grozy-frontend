import { Outlet, useLoaderData, useLocation, Link, Form, useFetcher } from "react-router";
import { useState, useEffect } from "react";
import type { Route } from "./+types/dashboard.layout";
import { requireUser } from "../utils/session.server";
import { getTheme } from "../utils/theme.server";
import { 
  LayoutDashboard, 
  Store, 
  ShoppingBag, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  User as UserIcon,
  ShieldCheck,
  FileText
} from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  const theme = await getTheme(request);
  return { user, theme };
}

export default function DashboardLayout() {
  const { user, theme } = useLoaderData<typeof loader>();
  const location = useLocation();
  const themeFetcher = useFetcher();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Close mobile sidebar on page navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const activeTheme = themeFetcher.formData?.get("theme") || theme;
  const isDark = activeTheme === "dark";

  // Role based navigation configuration
  const navigationItems = user.role === "super_admin" 
    ? [
        { name: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { name: "Vendors", href: "/dashboard/admin/vendors", icon: Store },
        { name: "Audit & Settings", href: "/dashboard/admin/settings", icon: Settings },
      ]
    : [
        { name: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
        { name: "Products", href: "/dashboard/vendor/products", icon: ShoppingBag },
        { name: "Orders", href: "/dashboard/vendor/orders", icon: FileText },
      ];

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-72 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 shrink-0">
        {/* Brand */}
        <div className="h-16 px-6 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-md shadow-sm">
            G
          </div>
          <span className="text-lg font-black tracking-tight text-slate-800 dark:text-white">grocy</span>
          <span className="text-[10px] px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold rounded-full border border-indigo-100 dark:border-indigo-900/40">
            {user.role === "super_admin" ? "Admin" : "Vendor"}
          </span>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 mt-6 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center font-bold">
            {user.role === "super_admin" ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <Store className="w-5 h-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-bold text-slate-800 dark:text-white block truncate">
              {user.name}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 block truncate">
              {user.email}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5">
          {navigationItems.map((item) => {
            const isActive = currentPath === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-500"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60">
          <Form method="post" action="/logout">
            <button
              type="submit"
              className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </Form>
        </div>
      </aside>

      {/* 2. MOBILE SIDEBAR OVERLAY */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
          {/* Menu Panel */}
          <aside className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full p-6 z-10 animate-[fadeIn_0.2s_ease-out]">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-md">
                  G
                </div>
                <span className="text-lg font-black tracking-tight text-slate-800 dark:text-white">grocy</span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 mb-6 p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 rounded-xl">
              <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center font-bold">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-800 dark:text-white block truncate">{user.name}</span>
                <span className="text-[10px] text-slate-400 truncate block">{user.email}</span>
              </div>
            </div>

            <nav className="flex-1 flex flex-col gap-1">
              {navigationItems.map((item) => {
                const isActive = currentPath === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-auto">
              <Form method="post" action="/logout">
                <button
                  type="submit"
                  className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-200 cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </Form>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between px-6 sticky top-0 z-30 transition-colors duration-300">
          <div className="flex items-center gap-4">
            {/* Hamburger menu for mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-md sm:text-lg font-bold tracking-tight text-slate-800 dark:text-white">
              {currentPath.includes("/admin/vendors") 
                ? "Vendor Management" 
                : currentPath.includes("/admin/settings") 
                  ? "Audit Logs & Settings" 
                  : currentPath.includes("/vendor/products") 
                    ? "Product Catalog" 
                    : currentPath.includes("/vendor/orders") 
                      ? "Order Processing" 
                      : "Dashboard Overview"}
            </h2>
          </div>

          <div className="flex items-center gap-3.5">
            {/* Theme Toggle Fetcher Form */}
            <themeFetcher.Form method="post" action="/action/set-theme">
              <input type="hidden" name="theme" value={isDark ? "light" : "dark"} />
              <button
                type="submit"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer"
                title={isDark ? "Activate Light Mode" : "Activate Dark Mode"}
              >
                {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
              </button>
            </themeFetcher.Form>

            {/* Quick avatar link */}
            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                {user.name.substring(0, 2)}
              </div>
              <span className="hidden sm:inline text-xs font-bold text-slate-700 dark:text-slate-300">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        {/* Content Container */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto fade-in">
            {/* Context contains current user object */}
            <Outlet context={{ user }} />
          </div>
        </main>
      </div>
    </div>
  );
}
