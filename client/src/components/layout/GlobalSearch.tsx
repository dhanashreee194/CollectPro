import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useGlobalSearch } from "../../hooks/useSearch";
import { formatCurrency, formatDate } from "../../lib/utils";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { data, isFetching } = useGlobalSearch(query);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const hasResults =
    (data?.members.length ?? 0) +
      (data?.payments.length ?? 0) +
      (data?.categories.length ?? 0) >
    0;

  return (
    <div
      ref={containerRef}
      className="relative min-w-0 flex-1 max-w-md"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          aria-label="Global search"
          placeholder="Search members, payments..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute z-50 mt-2 max-h-96 w-full overflow-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
          {isFetching && (
            <p className="px-2 py-3 text-sm text-slate-500">Searching...</p>
          )}
          {!isFetching && !hasResults && (
            <p className="px-2 py-3 text-sm text-slate-500">No matches found.</p>
          )}

          {(data?.members.length ?? 0) > 0 && (
            <div className="mb-3">
              <p className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Members
              </p>
              {data!.members.map((member) => (
                <Link
                  key={member.id}
                  to={`/members/${member.id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-2 py-2 hover:bg-slate-50"
                >
                  <p className="text-sm font-medium text-slate-800">{member.name}</p>
                  <p className="text-xs text-slate-500">
                    {member.mobile} · {member.category.name}
                  </p>
                </Link>
              ))}
            </div>
          )}

          {(data?.payments.length ?? 0) > 0 && (
            <div className="mb-3">
              <p className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Payments
              </p>
              {data!.payments.map((payment) => (
                <Link
                  key={payment.id}
                  to={`/members/${payment.member.id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-2 py-2 hover:bg-slate-50"
                >
                  <p className="text-sm font-medium text-slate-800">
                    {payment.member.name} · {formatCurrency(payment.amount)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(payment.paymentDate)}
                    {payment.referenceNumber
                      ? ` · Ref ${payment.referenceNumber}`
                      : ""}
                  </p>
                </Link>
              ))}
            </div>
          )}

          {(data?.categories.length ?? 0) > 0 && (
            <div>
              <p className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Categories
              </p>
              {data!.categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/members?categoryId=${category.id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-2 py-2 hover:bg-slate-50"
                >
                  <p className="text-sm font-medium text-slate-800">{category.name}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
