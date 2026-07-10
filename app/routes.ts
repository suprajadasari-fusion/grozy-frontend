import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  index("routes/store.tsx"),
  route("login", "routes/login.tsx"),
  route("logout", "routes/logout.tsx"),
  route("action/set-theme", "routes/set-theme.tsx"), // resource route for theme toggle
  
  layout("routes/dashboard.layout.tsx", [
    route("dashboard", "routes/dashboard.index.tsx"),
    route("dashboard/admin", "routes/dashboard.admin.tsx"),
    route("dashboard/admin/vendors", "routes/dashboard.admin.vendors.tsx"),
    route("dashboard/admin/settings", "routes/dashboard.admin.settings.tsx"),
    route("dashboard/vendor", "routes/dashboard.vendor.tsx"),
    route("dashboard/vendor/products", "routes/dashboard.vendor.products.tsx"),
    route("dashboard/vendor/orders", "routes/dashboard.vendor.orders.tsx"),
  ]),
] satisfies RouteConfig;
