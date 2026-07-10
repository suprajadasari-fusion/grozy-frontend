import type { ReactNode } from "react";

export type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  const baseStyles = "inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full tracking-wide uppercase transition-colors duration-200";

  const variants = {
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400",
    danger: "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400",
    info: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400",
    neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
