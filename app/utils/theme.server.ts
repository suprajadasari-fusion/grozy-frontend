import { createCookie } from "react-router";

export type Theme = "light" | "dark";

export const themeCookie = createCookie("grozy_theme", {
  path: "/",
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  httpOnly: false, // Accessible by JS on client too if needed
  maxAge: 31536000, // 1 year
});

export async function getTheme(request: Request): Promise<Theme> {
  const cookieHeader = request.headers.get("Cookie");
  const parsed = await themeCookie.parse(cookieHeader);
  return parsed === "dark" || parsed === "light" ? parsed : "light";
}

export async function setTheme(theme: Theme) {
  return themeCookie.serialize(theme);
}
