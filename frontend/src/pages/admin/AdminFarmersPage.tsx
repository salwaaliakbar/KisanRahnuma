import { useEffect, useState } from "react";

import { getFarmers } from "../../api/adminClient";
import { errorMessage } from "../../api/client";
import { AdminPageHeader, Badge, btnSecondary, ErrorNotice, LoadingBlocks, Panel } from "../../components/admin/ui";
import { ShieldIcon } from "../../components/icons";
import type { FarmerPage } from "../../types/admin";

const PAGE_SIZE = 20;
const LANGUAGES: Record<string, string> = { en: "English", ur: "Urdu", sd: "Sindhi" };

export default function AdminFarmersPage() {
  const [page, setPage] = useState<FarmerPage | null>(null);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    getFarmers(offset, PAGE_SIZE)
      .then((p) => !cancelled && setPage(p))
      .catch((err) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [offset]);

  const from = page && page.total > 0 ? page.offset + 1 : 0;
  const to = page ? Math.min(page.offset + page.items.length, page.total) : 0;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="People"
        title="Farmers"
        intro="Everyone who has started a conversation. Farmers are shown only by an anonymous ID."
        actions={page && <Badge tone="wheat">{page.total.toLocaleString()} farmers</Badge>}
      />

      {error && <ErrorNotice>{error}</ErrorNotice>}
      {!error && !page && <LoadingBlocks rows={2} />}

      {page && !error && (
        <Panel bodyClassName="">
          <div className="overflow-x-auto">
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
                      No farmers yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5">
            <p className="flex items-center gap-1.5 text-sm text-ink-3">
              <ShieldIcon width={15} height={15} /> Showing {from}–{to} of {page.total.toLocaleString()}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                className={btnSecondary}
              >
                Previous
              </button>
              <button type="button" disabled={to >= page.total} onClick={() => setOffset(offset + PAGE_SIZE)} className={btnSecondary}>
                Next
              </button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}

function ConsentBadge({ value }: { value: boolean | null }) {
  if (value === true) return <Badge tone="good">Yes</Badge>;
  if (value === false) return <Badge tone="bad">No</Badge>;
  return <Badge>Not answered</Badge>;
}
