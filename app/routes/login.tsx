import { Form, redirect, useActionData, useNavigation, useSearchParams } from "react-router";
import { z } from "zod";
import type { Route } from "./+types/login";
import { mockApi } from "../api/mock";
import { createUserSession, getUserId } from "../utils/session.server";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useState } from "react";

// Form validation schema
const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export function meta() {
  return [
    { title: "Login | Grocy Admin Portal" },
    { name: "description", content: "Access your vendor or super admin dashboard" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await getUserId(request);
  if (userId) {
    return redirect("/dashboard");
  }
  return {};
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");
  const redirectTo = formData.get("redirectTo")?.toString() || "/dashboard";

  // Validate form with Zod
  const result = loginSchema.safeParse({ email, password });
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return {
      errors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        form: undefined,
      },
      values: { email: email?.toString() || "" },
    };
  }

  try {
    const user = await mockApi.login(result.data.email, result.data.password);
    return createUserSession(user.id, user.role, redirectTo);
  } catch (error: any) {
    return {
      errors: {
        email: undefined,
        password: undefined,
        form: error.message || "Invalid credentials",
      },
      values: { email: result.data.email },
    };
  }
}

export default function Login() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/dashboard";
  const isSubmitting = navigation.state === "submitting";

  // Quick fill helper
  const [emailVal, setEmailVal] = useState(actionData?.values?.email || "");
  const [passVal, setPassVal] = useState("");

  const fillCredentials = (email: string) => {
    setEmailVal(email);
    setPassVal("password");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950">
      {/* Branding Column - Hidden on mobile */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-tr from-indigo-700 via-indigo-600 to-violet-700 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Abstract background shapes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-2xl transform -translate-x-1/4 translate-y-1/4" />
        
        <div className="flex items-center gap-2.5 relative z-10">
          <div className="w-10 h-10 bg-white text-indigo-600 rounded-xl flex items-center justify-center font-black text-xl shadow-md">
            G
          </div>
          <span className="text-xl font-bold tracking-tight">grocy</span>
          <span className="text-xs px-2 py-0.5 bg-white/10 text-white/80 font-semibold rounded-full">v2.0</span>
        </div>

        <div className="my-auto relative z-10 max-w-lg">
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight text-white mb-6">
            Simplifying Grocery & Vendor Operations.
          </h1>
          <p className="text-indigo-100 text-lg leading-relaxed mb-8">
            Manage product catalogs, monitor system-wide analytics, process vendor requests, and view detailed financial reports all in one unified, modern workspace.
          </p>
          <div className="flex gap-4">
            <div className="p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 flex-1">
              <span className="text-2xl font-black text-white block">100%</span>
              <span className="text-xs text-indigo-200 uppercase font-semibold tracking-wider">SSR Enabled</span>
            </div>
            <div className="p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 flex-1">
              <span className="text-2xl font-black text-white block">Real-time</span>
              <span className="text-xs text-indigo-200 uppercase font-semibold tracking-wider">TanStack Query</span>
            </div>
          </div>
        </div>

        <div className="text-indigo-200 text-xs relative z-10 flex justify-between">
          <span>&copy; 2026 Grocy Inc.</span>
          <span>All rights reserved.</span>
        </div>
      </div>

      {/* Login Form Column */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 md:hidden">
            <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-md">
              G
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">grocy</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              Welcome back
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Sign in to manage your inventory and dashboard metrics.
            </p>
          </div>

          {actionData?.errors?.form && (
            <div className="p-4 mb-6 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 flex items-start gap-2.5 animate-pulse">
              <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{actionData.errors.form}</span>
            </div>
          )}

          <Form method="post" className="flex flex-col gap-5">
            <input type="hidden" name="redirectTo" value={redirectTo} />
            
            <Input
              label="Email Address"
              type="email"
              name="email"
              placeholder="e.g. admin@grocy.com"
              required
              value={emailVal}
              onChange={(e) => setEmailVal(e.target.value)}
              error={actionData?.errors?.email}
            />

            <Input
              label="Password"
              type="password"
              name="password"
              placeholder="••••••••"
              required
              value={passVal}
              onChange={(e) => setPassVal(e.target.value)}
              error={actionData?.errors?.password}
            />

            <div className="flex items-center justify-between text-sm mt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 bg-transparent dark:border-slate-800"
                />
                <span className="text-slate-600 dark:text-slate-400 font-medium">Remember me</span>
              </label>
              <a href="#" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                Forgot password?
              </a>
            </div>

            <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
              Sign In
            </Button>
          </Form>

          {/* Quick-Login Helpers for developer evaluation */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3 text-center">
              Quick Sandbox Logins
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillCredentials("admin@grocy.com")}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 rounded-lg hover:border-indigo-500/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex flex-col items-center text-center cursor-pointer"
              >
                <span className="text-indigo-600 dark:text-indigo-400 font-black">Super Admin</span>
                <span className="text-[10px] text-slate-400 mt-0.5">admin@grocy.com</span>
              </button>
              <button
                type="button"
                onClick={() => fillCredentials("vendor@grocy.com")}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 rounded-lg hover:border-indigo-500/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex flex-col items-center text-center cursor-pointer"
              >
                <span className="text-emerald-600 dark:text-emerald-400 font-black">Vendor Portal</span>
                <span className="text-[10px] text-slate-400 mt-0.5">vendor@grocy.com</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
