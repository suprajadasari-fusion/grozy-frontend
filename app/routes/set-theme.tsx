import { data, redirect } from "react-router";
import type { Route } from "./+types/set-theme";
import { setTheme, getTheme } from "../utils/theme.server";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const currentTheme = await getTheme(request);
  const newTheme = formData.get("theme") || (currentTheme === "dark" ? "light" : "dark");
  
  if (newTheme !== "light" && newTheme !== "dark") {
    return data({ error: "Invalid theme" }, { status: 400 });
  }

  const cookieValue = await setTheme(newTheme);
  
  // Return a success JSON or redirect back to the referrer
  const referer = request.headers.get("Referer") || "/dashboard";
  return redirect(referer, {
    headers: {
      "Set-Cookie": cookieValue,
    },
  });
}

// Redirect if hit via GET
export async function loader() {
  return redirect("/dashboard");
}
