import { createCookieSessionStorage, redirect } from "react-router";
import { mockApi, type User } from "../api/mock";

const sessionSecret = process.env.SESSION_SECRET || "grocy-secret-key-12345";

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "grocy_session",
    secure: process.env.NODE_ENV === "production",
    secrets: [sessionSecret],
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
  },
});

export async function getSession(request: Request) {
  const cookie = request.headers.get("Cookie");
  return sessionStorage.getSession(cookie);
}

export async function getUserId(request: Request): Promise<string | undefined> {
  const session = await getSession(request);
  const userId = session.get("userId");
  return userId;
}

export async function getUser(request: Request): Promise<User | null> {
  const userId = await getUserId(request);
  if (!userId) return null;

  try {
    const user = await mockApi.getUser(userId);
    return user;
  } catch (error) {
    return null;
  }
}

export async function requireUserId(
  request: Request,
  redirectTo: string = new URL(request.url).pathname
): Promise<string> {
  const userId = await getUserId(request);
  if (!userId) {
    const searchParams = new URLSearchParams([["redirectTo", redirectTo]]);
    throw redirect(`/login?${searchParams.toString()}`);
  }
  return userId;
}

export async function requireUser(request: Request): Promise<User> {
  const userId = await requireUserId(request);
  const user = await mockApi.getUser(userId);
  if (!user) {
    throw redirect("/login");
  }
  return user;
}

export async function requireAdmin(request: Request): Promise<User> {
  const user = await requireUser(request);
  if (user.role !== "super_admin") {
    throw redirect("/dashboard");
  }
  return user;
}

export async function requireVendor(request: Request): Promise<User & { vendorId: string }> {
  const user = await requireUser(request);
  if (user.role !== "vendor" || !user.vendorId) {
    throw redirect("/dashboard");
  }
  return user as User & { vendorId: string };
}

export async function createUserSession(
  userId: string,
  role: string,
  redirectTo: string
) {
  const session = await sessionStorage.getSession();
  session.set("userId", userId);
  session.set("role", role);
  return redirect(redirectTo, {
    headers: {
      "Set-Cookie": await sessionStorage.commitSession(session),
    },
  });
}

export async function logout(request: Request) {
  const session = await getSession(request);
  return redirect("/login", {
    headers: {
      "Set-Cookie": await sessionStorage.destroySession(session),
    },
  });
}
