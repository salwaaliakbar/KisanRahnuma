import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getFarmers } from "../../api/adminClient";
import { AdminPageHeader, Badge, ErrorNotice, LoadingState, Panel, Spinner } from "../../components/admin/ui";
import { ArrowRightIcon, CloseIcon, SearchIcon, ShieldIcon } from "../../components/icons";
import { prefetchQuery, useCachedQuery } from "../../hooks/useCachedQuery";

const PAGE_SIZES = [10, 20, 50, 100];
const LANGUAGES: Record<string, string> = { en: "English", ur: "Urdu", sd: "Sindhi" };

export default function AdminFarmersPage() {
  // Search, page and page size live in the URL, so a reload or a shared link keeps them.
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const size = PAGE_SIZES.includes(Number(params.get("size"))) ? Number(params.get("size")) : 20;
  const pageNo = Math.max(1, Number(params.get("page")) || 1);

  const [draft, setDraft] = useState(query);

  function update(next: { q?: string; page?: number; size?: number }) {
    const q = next.q ?? query;
    const p = next.page ?? pageNo;
    const s = next.size ?? size;
    const out: Record<string, string> = {};
    if (q) out.q = q;
    if (p > 1) out.page = String(p);
    if (s !== 20) out.size = String(s);
    setParams(out, { replace: true });
  }

  // Search as the admin types (after a short pause), always from page 1.
  useEffect(() => {
    if (draft.trim() === query) return;
    const timer = setTimeout(() => update({ q: draft.trim(), page: 1 }), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const keyFor = (p: number) => `farmers:${query}:${size}:${p}`;
  const { data: page, loading, error } = useCachedQuery(keyFor(pageNo), () => getFarmers((pageNo - 1) * size, size, query));

  useEffect(() => {
    if (!page || loading) return;
    const last = Math.max(1, Math.ceil(page.total / size));
    // A page past the end (e.g. after a search narrowed the list) jumps to the last page.
    if (pageNo > last) update({ page: last });
    // Load the next page in the background, so "Next" opens instantly.
    else if (pageNo < last) prefetchQuery(keyFor(pageNo + 1), () => getFarmers(pageNo * size, size, query));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, loading]);

  const total = page?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / size));
  const from = total === 0 ? 0 : (pageNo - 1) * size + 1;
  const to = Math.min(pageNo * size, total);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="People"
        title="Farmers"
        intro="Everyone who has started a conversation. Farmers are shown only by an anonymous ID."
        actions={page && <Badge tone="wheat">{page.total.toLocaleString()} {query ? "found" : "farmers"}</Badge>}
      />

      {/* search */}
      <label className="relative block max-w-xl">
        <SearchIcon width={18} height={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Search by farmer ID, district, language or channel"
          aria-label="Search farmers"
          className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
        />
        {draft && (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              update({ q: "", page: 1 });
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-canvas hover:text-ink"
          >
            <CloseIcon width={14} height={14} />
          </button>
        )}
      </label>

      {error && <ErrorNotice>{error}</ErrorNotice>}
      {!error && !page && <LoadingState label="Loading farmers…" />}

      {page && (
        <Panel bodyClassName="">
          <div className="relative">
          {loading && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-white/60 backdrop-blur-[1px]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink-2 shadow-md ring-1 ring-line">
                <Spinner size={18} /> Loading…
              </span>
            </div>
          )}
          <div className="overflow-x-auto" aria-busy={loading}>
            <table className="w-full text-left text-sm">
              <thead className="bg-soil text-xs uppercase tracking-wide text-ink-3">
                <tr>
                  <th className="px-5 py-3 font-medium">Farmer ID</th>
                  <th className="px-5 py-3 font-medium">Channel</th>
                  <th className="px-5 py-3 font-medium">Language</th>
                  <th className="px-5 py-3 font-medium">District</th>
                  <th className="px-5 py-3 font-medium">Usage consent</th>
                  <th className="px-5 py-3 font-medium">Weekly updates</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {page.items.map((f) => (
                  <tr key={f.farmer_id} className="transition-colors hover:bg-brand-50/40">
                    <td className="px-5 py-3">
                      <code className="rounded-md bg-canvas px-1.5 py-0.5 text-xs text-ink-2" title={f.farmer_id}>
                        {f.farmer_id.slice(0, 8)}
                      </code>
                    </td>
                    <td className="px-5 py-3 capitalize text-ink-2">{f.channel}</td>
                    <td className="px-5 py-3 text-ink-2">{LANGUAGES[f.language] ?? f.language}</td>
                    <td className="px-5 py-3 capitalize text-ink-2">{f.district ?? <span className="text-ink-3">—</span>}</td>
                    <td className="px-5 py-3">
                      <ConsentBadge value={f.usage_consent} />
                    </td>
                    <td className="px-5 py-3">
                      <ConsentBadge value={f.weekly_updates} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink-3">{new Date(f.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {page.items.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-ink-3">
                      {query ? <>No farmers match “{query}”.</> : "No farmers yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>

          {/* pagination */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line px-5 py-3.5">
            <p className="flex items-center gap-1.5 text-sm text-ink-3">
              <ShieldIcon width={15} height={15} />
              {total === 0 ? "No results" : (
                <>
                  Showing <b className="font-semibold text-ink">{from}–{to}</b> of <b className="font-semibold text-ink">{total.toLocaleString()}</b>
                </>
              )}
            </p>
            <label className="flex items-center gap-2 text-sm text-ink-3">
              Rows per page
              <select
                value={size}
                onChange={(e) => update({ size: Number(e.target.value), page: 1 })}
                className="rounded-lg border border-line bg-white px-2 py-1 text-sm text-ink"
              >
                {PAGE_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <Pagination page={pageNo} pages={pages} onPage={(p) => update({ page: p })} />
          </div>
        </Panel>
      )}
    </div>
  );
}

/** Previous / numbered pages (with … gaps) / Next. */
function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  const items = pageItems(page, pages);
  const btn = "grid h-8 min-w-8 place-items-center rounded-lg px-2 text-sm font-medium transition-colors";
  return (
    <nav className="ml-auto flex items-center gap-1" aria-label="Pages">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={`${btn} text-ink-2 hover:bg-canvas disabled:pointer-events-none disabled:opacity-35`}
      >
        <ArrowRightIcon width={16} height={16} className="rotate-180" />
      </button>
      {items.map((it, i) =>
        it === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-sm text-ink-3">
            …
          </span>
        ) : (
          <button
            key={it}
            type="button"
            onClick={() => onPage(it)}
            aria-current={it === page ? "page" : undefined}
            className={`${btn} ${it === page ? "bg-brand-600 text-white shadow-sm" : "text-ink-2 hover:bg-canvas"}`}
          >
            {it}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
        className={`${btn} text-ink-2 hover:bg-canvas disabled:pointer-events-none disabled:opacity-35`}
      >
        <ArrowRightIcon width={16} height={16} />
      </button>
    </nav>
  );
}

/** 1 … 4 5 6 … 12: first, last, and the pages around the current one. */
function pageItems(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const around = [page - 1, page, page + 1].filter((p) => p > 1 && p < pages);
  const out: (number | "…")[] = [1];
  if (around[0] > 2) out.push("…");
  out.push(...around);
  if (around[around.length - 1] < pages - 1) out.push("…");
  out.push(pages);
  return out;
}

function ConsentBadge({ value }: { value: boolean | null }) {
  if (value === true) return <Badge tone="good">Yes</Badge>;
  if (value === false) return <Badge tone="bad">No</Badge>;
  return <Badge>Not answered</Badge>;
}
