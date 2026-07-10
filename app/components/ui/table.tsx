import type { ReactNode } from "react";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children: ReactNode;
}

export function Table({ className = "", children, ...props }: TableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800/60">
      <table className={`w-full border-collapse text-left text-sm ${className}`} {...props}>
        {children}
      </table>
    </div>
  );
}

export interface TableSectionProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: ReactNode;
}

export function TableHeader({ className = "", children, ...props }: TableSectionProps) {
  return (
    <thead className={`bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/60 ${className}`} {...props}>
      {children}
    </thead>
  );
}

export function TableBody({ className = "", children, ...props }: TableSectionProps) {
  return <tbody className={`divide-y divide-slate-100 dark:divide-slate-800/40 ${className}`} {...props}>{children}</tbody>;
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: ReactNode;
}

export function TableRow({ className = "", children, onClick, ...props }: TableRowProps) {
  return (
    <tr
      onClick={onClick}
      className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </tr>
  );
}

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: ReactNode;
}

export function TableHead({ className = "", children, ...props }: TableCellProps) {
  return (
    <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${className}`} {...props}>
      {children}
    </th>
  );
}

export function TableCell({ className = "", children, ...props }: TableCellProps) {
  return (
    <td className={`px-6 py-4 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap ${className}`} {...props}>
      {children}
    </td>
  );
}

