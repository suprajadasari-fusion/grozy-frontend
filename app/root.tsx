import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
  useNavigation,
} from "react-router";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { Route } from "./+types/root";
import { getTheme } from "./utils/theme.server";
import { getUser } from "./utils/session.server";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800;900&display=swap",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const theme = await getTheme(request);
  const user = await getUser(request);
  return { theme, user };
}

export function Layout({ children }: { children: React.ReactNode }) {
  // Access loader data safely. In case of an error or initial load before root loader runs,
  // we default to light theme.
  const data = useRouteLoaderData<typeof loader>("root");
  const theme = data?.theme || "light";
  const navigation = useNavigation();
  const isNavigating = navigation.state !== "idle";

  return (
    <html lang="en" className={theme === "dark" ? "dark" : ""}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="font-sans antialiased text-gray-900 bg-slate-50 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
        {/* Global Loading Top Bar */}
        {isNavigating && (
          <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 z-50 animate-[loading_1.5s_infinite_ease-in-out]" />
        )}
        
        {children}
        
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  // Instantiate QueryClient in React state to ensure it doesn't leak between requests in SSR
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404 - Not Found" : `Error ${error.status}`;
    details =
      error.status === 404
        ? "The page you are looking for does not exist or has been moved."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md p-8 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 bg-red-100 dark:bg-red-950/30 rounded-full text-red-600 dark:text-red-400">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">{message}</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">{details}</p>
        
        <div className="flex flex-col gap-2">
          <a
            href="/dashboard"
            className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-500 transition-colors shadow-sm"
          >
            Go to Dashboard
          </a>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Try Again
          </button>
        </div>

        {stack && (
          <div className="mt-8 text-left">
            <p className="text-xs font-semibold text-slate-400 mb-2">Stack Trace (Development Only):</p>
            <pre className="p-4 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 rounded-lg overflow-x-auto text-[10px] leading-relaxed max-h-40 border border-slate-200 dark:border-slate-900">
              <code>{stack}</code>
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}
