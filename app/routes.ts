import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  index("routes/store.tsx"),
  route("login", "routes/login.tsx"),
  route("logout", "routes/logout.tsx"),
  route("action/set-theme", "routes/set-theme.tsx"), // resource route for theme toggle
  
  layout("routes/dashboard.layout.tsx", [
    route("dashboard", "routes/dashboard.index.tsx"),
    // Admin Routes
    route("dashboard/admin", "routes/dashboard.admin.tsx"),
    route("dashboard/admin/vendors", "routes/dashboard.admin.vendors.tsx"),
    route("dashboard/admin/customers", "routes/dashboard.admin.customers.tsx"),
    route("dashboard/admin/banners", "routes/dashboard.admin.banners.tsx"),
    route("dashboard/admin/coupons", "routes/dashboard.admin.coupons.tsx"),
    route("dashboard/admin/roles", "routes/dashboard.admin.roles.tsx"),
    route("dashboard/admin/settings", "routes/dashboard.admin.settings.tsx"),
    
    // Vendor Routes
    route("dashboard/vendor", "routes/dashboard.vendor.tsx"),
    route("dashboard/vendor/products", "routes/dashboard.vendor.products.tsx"),
    route("dashboard/vendor/inventory", "routes/dashboard.vendor.inventory.tsx"),
    route("dashboard/vendor/orders", "routes/dashboard.vendor.orders.tsx"),
    route("dashboard/vendor/analytics", "routes/dashboard.vendor.analytics.tsx"),
    route("dashboard/vendor/profile", "routes/dashboard.vendor.profile.tsx"),
  ]),
] satisfies RouteConfig;
