import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "../../lib/utils";

type SearchBoxProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
};

export function SearchBox({
  value,
  onChange,
  placeholder = "Search...",
  label,
  className,
}: SearchBoxProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative flex h-11 items-center">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3.5 h-4 w-4 shrink-0 text-slate-400"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label || placeholder}
          className="h-full w-full rounded-xl border border-slate-300 bg-white py-0 pl-10 pr-3.5 text-sm leading-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>
    </div>
  );
}

export function QueryErrorState({
  title = "Something went wrong",
  description = "We could not load this data. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-12 text-center dark:border-rose-900/40 dark:bg-rose-950/20">
      <h4 className="text-base font-semibold text-rose-800 dark:text-rose-200">
        {title}
      </h4>
      <p className="max-w-sm text-sm text-rose-700/80 dark:text-rose-300/80">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function Loader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Search className="h-5 w-5" />
      </div>
      <h4 className="text-base font-semibold text-slate-800">{title}</h4>
      {description && <p className="max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

type StatCardProps = {
  title: string;
  value: string | number;
  icon?: ReactNode;
  hint?: string;
  tone?: "emerald" | "sky" | "amber" | "rose" | "slate";
};

const toneStyles: Record<
  NonNullable<StatCardProps["tone"]>,
  { card: string; icon: string }
> = {
  emerald: {
    card: "border-emerald-100 bg-gradient-to-br from-white to-emerald-50/60",
    icon: "bg-emerald-100 text-emerald-700",
  },
  sky: {
    card: "border-sky-100 bg-gradient-to-br from-white to-sky-50/60",
    icon: "bg-sky-100 text-sky-700",
  },
  amber: {
    card: "border-amber-100 bg-gradient-to-br from-white to-amber-50/60",
    icon: "bg-amber-100 text-amber-700",
  },
  rose: {
    card: "border-rose-100 bg-gradient-to-br from-white to-rose-50/60",
    icon: "bg-rose-100 text-rose-700",
  },
  slate: {
    card: "border-slate-200 bg-white",
    icon: "bg-slate-100 text-slate-600",
  },
};

export function StatCard({
  title,
  value,
  icon,
  hint,
  tone = "slate",
}: StatCardProps) {
  const styles = toneStyles[tone];

  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-sm shadow-slate-900/5",
        styles.card
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 xl:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        {icon && (
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              styles.icon
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
