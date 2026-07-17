import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { EmptyState, Loader } from "./Feedback";
import { cn } from "../../lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  className?: string;
  sortable?: boolean;
  searchable?: boolean;
  render: (row: T) => ReactNode;
  searchValue?: (row: T) => string;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  rowKey: (row: T) => string;
  sortKey?: string;
  sortDir?: "asc" | "desc";
  onSortChange?: (key: string) => void;
  selectable?: boolean;
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  stickyHeader?: boolean;
  enableColumnSearch?: boolean;
};

export function DataTable<T>({
  columns,
  data,
  loading,
  emptyTitle = "No records found",
  emptyDescription,
  rowKey,
  sortKey,
  sortDir,
  onSortChange,
  selectable,
  selectedKeys = [],
  onSelectionChange,
  stickyHeader = true,
  enableColumnSearch = false,
}: DataTableProps<T>) {
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>(
    {}
  );

  const filteredData = useMemo(() => {
    if (!enableColumnSearch) return data;
    return data.filter((row) =>
      columns.every((column) => {
        const filter = columnFilters[column.key]?.trim().toLowerCase();
        if (!filter || !column.searchable) return true;
        const value = (
          column.searchValue?.(row) ?? String(column.render(row) ?? "")
        ).toLowerCase();
        return value.includes(filter);
      })
    );
  }, [columns, columnFilters, data, enableColumnSearch]);

  if (loading) return <Loader />;

  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const allKeys = filteredData.map(rowKey);
  const allSelected =
    allKeys.length > 0 && allKeys.every((key) => selectedKeys.includes(key));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    onSelectionChange(allSelected ? [] : allKeys);
  };

  const toggleOne = (key: string) => {
    if (!onSelectionChange) return;
    if (selectedKeys.includes(key)) {
      onSelectionChange(selectedKeys.filter((k) => k !== key));
    } else {
      onSelectionChange([...selectedKeys, key]);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead
          className={cn(
            "border-b border-slate-200 bg-slate-50/95 text-xs uppercase tracking-wide text-slate-500",
            stickyHeader && "sticky top-0 z-10 backdrop-blur"
          )}
        >
          <tr>
            {selectable && (
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((column) => {
              const active = sortKey === column.key;
              const canSort = Boolean(column.sortable && onSortChange);

              return (
                <th
                  key={column.key}
                  className={cn("px-4 py-3 font-semibold", column.className)}
                >
                  {canSort ? (
                    <button
                      type="button"
                      onClick={() => onSortChange?.(column.key)}
                      className="inline-flex items-center gap-1.5 transition hover:text-slate-800"
                    >
                      {column.header}
                      {active && sortDir === "asc" ? (
                        <ArrowUp className="h-3.5 w-3.5" />
                      ) : active && sortDir === "desc" ? (
                        <ArrowDown className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
          {enableColumnSearch && (
            <tr className="border-b border-slate-100 bg-white">
              {selectable && <th className="px-4 py-2" />}
              {columns.map((column) => (
                <th key={`${column.key}-filter`} className="px-4 py-2 normal-case">
                  {column.searchable ? (
                    <input
                      value={columnFilters[column.key] ?? ""}
                      onChange={(e) =>
                        setColumnFilters((prev) => ({
                          ...prev,
                          [column.key]: e.target.value,
                        }))
                      }
                      placeholder="Filter..."
                      className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-normal text-slate-700 outline-none focus:border-emerald-500"
                    />
                  ) : null}
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {filteredData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (selectable ? 1 : 0)}
                className="px-4 py-10 text-center text-slate-500"
              >
                No rows match the column filters.
              </td>
            </tr>
          ) : (
            filteredData.map((row) => {
              const key = rowKey(row);
              return (
                <tr
                  key={key}
                  className="border-b border-slate-100 transition hover:bg-slate-50/70"
                >
                  {selectable && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedKeys.includes(key)}
                        onChange={() => toggleOne(key)}
                        aria-label={`Select row ${key}`}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "px-4 py-3 text-slate-700",
                        column.className
                      )}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
