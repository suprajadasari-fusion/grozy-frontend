import { redirect } from "react-router";
import type { Route } from "./+types/dashboard.index";
import { requireUser } from "../utils/session.server";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);
  
  if (user.role === "super_admin") {
    return redirect("/dashboard/admin");
  } else if (user.role === "vendor") {
    return redirect("/dashboard/vendor");
  }
  
  return redirect("/login");
}

export default function DashboardIndex() {
  return null;
}
