import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { contentProblems, getContent, getCropForecast, saveContent } from "../../api/adminClient";
import { errorMessage } from "../../api/client";
import { AdminPageHeader, Badge, btnPrimary, btnSecondary, ErrorNotice, LoadingBlocks } from "../../components/admin/ui";
import CropForecastChart from "../../components/admin/CropForecastChart";
import { AlertIcon, CheckIcon, PencilIcon, PriceIcon } from "../../components/icons";
import type { CropForecastItem } from "../../types/admin";

interface LocalizedText {
  en: string;
  ur: string;
  sd: string;
}

interface CropRate {
  rate: number;
  source: LocalizedText;
  date: string;
}

interface CropEntry {
  id: string;
  name: LocalizedText;
  unit: LocalizedText;
  rates: Record<string, CropRate>;
  [key: string]: unknown; // trend, expected: shown elsewhere, preserved as-is on save
}

interface District {
  id: string;
  name: LocalizedText;
}

interface CropRatesContent {
  districts: District[];
  crops: CropEntry[];
  [key: string]: unknown;
}

const FILENAME = "crop_rates.json";
const STALE_DAYS = 7;

/** Editable boxes stand out clearly from the read-only values around them. */
const editBox =
  "rounded-lg border-2 border-brand-300 bg-white px-3 py-2 text-sm font-medium text-ink shadow-sm outline-none transition hover:border-brand-500 focus:border-brand-600 focus:ring-4 focus:ring-brand-100";

/** The daily price-update screen. Prices are read-only until the operator clicks Edit prices. */
export default function AdminCropPricesPage() {
  const [params] = useSearchParams();
  const [content, setContent] = useState<CropRatesContent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // While editing, changes go into a working copy; Save writes it, Cancel drops it.
  const [draft, setDraft] = useState<CropRatesContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [forecasts, setForecasts] = useState<CropForecastItem[] | null>(null);

  useEffect(() => {
    getContent(FILENAME)
      .then((data) => {
        const file = data as CropRatesContent;
        setContent(file);
        if (params.get("edit") === "1") setDraft(structuredClone(file)); // ?edit=1 opens in edit mode
      })
      .catch((err) => setLoadError(errorMessage(err)));
    getCropForecast()
      .then((page) => setForecasts(page.items))
      .catch(() => setForecasts([])); // the price grid above still works without the forecast
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editing = draft !== null;
  const changed = editing && JSON.stringify(draft) !== JSON.stringify(content);

  useEffect(() => {
    if (!changed) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [changed]);

  function startEdit() {
    if (!content) return;
    setDraft(structuredClone(content));
    setSaveError(null);
    setSavedAt(null);
  }

  function cancelEdit() {
    if (changed && !window.confirm("Discard your changes to the prices?")) return;
    setDraft(null);
    setSaveError(null);
  }

  function updateRate(cropId: string, districtId: string, patch: Partial<CropRate>) {
    setDraft((d) =>
      d
        ? {
            ...d,
            crops: d.crops.map((c) =>
              c.id === cropId ? { ...c, rates: { ...c.rates, [districtId]: { ...c.rates[districtId], ...patch } } } : c,
            ),
          }
        : d,
    );
  }

  function setAllDatesToday() {
    const today = isoToday();
    setDraft((d) =>
      d
        ? {
            ...d,
            crops: d.crops.map((c) => ({
              ...c,
              rates: Object.fromEntries(Object.entries(c.rates).map(([k, r]) => [k, { ...r, date: today }])),
            })),
          }
        : d,
    );
  }

  async function handleSave() {
    if (!draft) return;
    setSaving(true);
    setSaveError(null);
    try {
      const saved = await saveContent(FILENAME, draft);
      setContent(saved as CropRatesContent);
      setDraft(null);
      setSavedAt(new Date());
    } catch (err) {
      const problems = contentProblems(err);
      setSaveError(problems.length ? problems.join("; ") : errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const shown = draft ?? content;

  const saveButtons = (
    <>
      <button type="button" onClick={cancelEdit} disabled={saving} className={`${btnSecondary} !py-2`}>
        Cancel
      </button>
      <button type="button" onClick={handleSave} disabled={saving || !changed} className={`${btnPrimary} !py-2`}>
        {saving ? "Saving…" : "Save prices"}
      </button>
    </>
  );

  return (
    <div className={`space-y-8 ${editing ? "pb-20" : ""}`}>
      <AdminPageHeader
        eyebrow="Daily update"
        title="Crop prices"
        intro="Today's rate, source and date for each crop and district. Farmers see the change on their next request."
        actions={
          content &&
          (editing ? (
            <>
              <button type="button" onClick={setAllDatesToday} className="text-sm font-medium text-brand-700 hover:underline">
                Set all dates to today
              </button>
              {saveButtons}
            </>
          ) : (
            <>
              {savedAt && (
                <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
                  <CheckIcon width={16} height={16} /> Prices saved
                </span>
              )}
              <button type="button" onClick={startEdit} className={btnPrimary}>
                <PencilIcon width={16} height={16} /> Edit prices
              </button>
            </>
          ))
        }
      />

      {loadError && <ErrorNotice>{loadError}</ErrorNotice>}
      {!content && !loadError && <LoadingBlocks rows={3} />}

      {editing && (
        <div className="flex items-center gap-2.5 rounded-xl border border-brand-300 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            <PencilIcon width={12} height={12} /> Editing
          </span>
          <span>
            Change the values in the green boxes, then click <b>Save prices</b>.
          </span>
        </div>
      )}

      {saveError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-negative/30 bg-negative/5 px-4 py-3 text-sm text-negative">
          <AlertIcon width={16} height={16} className="mt-0.5 shrink-0" /> Not saved: {saveError}
        </div>
      )}

      {forecasts && forecasts.length > 0 && !editing && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-3">Price forecast</h2>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {forecasts.map((item) => (
              <section key={item.crop_id} className="rounded-2xl border border-line bg-white p-4 shadow-sm shadow-brand-950/[0.03]">
                <header className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-brand-950">{item.label}</h3>
                  <span className="text-xs text-ink-3">{item.n_years} years of data</span>
                </header>
                <CropForecastChart item={item} />
                <p className="mt-2 text-xs text-ink-2">
                  {item.target_year} estimate: <b className="text-wheat-700">Rs {Math.round(item.low).toLocaleString()} – {Math.round(item.high).toLocaleString()}</b> per {item.unit}
                </p>
              </section>
            ))}
          </div>
        </div>
      )}

      {shown && (
        <div className="space-y-6">
          {shown.crops.map((crop) => {
            const original = content?.crops.find((c) => c.id === crop.id) ?? crop;
            const latest = Object.values(original.rates)
              .map((r) => r.date)
              .sort()
              .at(-1);

            return (
              <section
                key={crop.id}
                className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
                  editing ? "border-brand-400 ring-4 ring-brand-100" : "border-line shadow-sm shadow-brand-950/[0.03]"
                }`}
              >
                <header className={`flex flex-wrap items-center gap-3 border-b px-5 py-3.5 ${editing ? "border-brand-200 bg-brand-50" : "border-line"}`}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-brand-700 ring-1 ring-brand-100">
                    <PriceIcon width={17} height={17} />
                  </span>
                  <h2 className="font-semibold text-brand-950">{crop.name.en}</h2>
                  <Badge tone="wheat">per {crop.unit.en}</Badge>
                  {latest && <span className="ml-auto text-xs text-ink-3">Last updated {formatDate(latest)}</span>}
                </header>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-soil text-xs uppercase tracking-wide text-ink-3">
                      <tr>
                        <th className="px-5 py-2.5 font-medium">District</th>
                        <th className="px-5 py-2.5 font-medium">Rate (Rs)</th>
                        <th className="px-5 py-2.5 font-medium">Source</th>
                        <th className="px-5 py-2.5 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {shown.districts.map((district) => {
                        const rate = crop.rates[district.id];
                        if (!rate) return null;
                        const label = `${crop.name.en} in ${district.name.en}`;
                        return (
                          <tr key={district.id} className={editing ? "bg-brand-50/50" : "hover:bg-soil/50"}>
                            <td className="px-5 py-3 font-medium text-ink">{district.name.en}</td>
                            <td className="px-5 py-3">
                              {editing ? (
                                <label className="relative block w-36">
                                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-ink-3">Rs</span>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    aria-label={`Rate for ${label}`}
                                    value={rate.rate}
                                    onChange={(e) => {
                                      const value = Number(e.target.value);
                                      if (!Number.isNaN(value)) updateRate(crop.id, district.id, { rate: value });
                                    }}
                                    className={`w-full pl-9 tabular-nums ${editBox}`}
                                  />
                                </label>
                              ) : (
                                <span className="font-semibold tabular-nums text-ink">Rs {rate.rate.toLocaleString()}</span>
                              )}
                            </td>
                            <td className="px-5 py-3">
                              {editing ? (
                                <input
                                  type="text"
                                  aria-label={`Source for ${label}`}
                                  value={rate.source.en}
                                  onChange={(e) => updateRate(crop.id, district.id, { source: { ...rate.source, en: e.target.value } })}
                                  className={`w-full min-w-56 ${editBox}`}
                                />
                              ) : (
                                <span className="text-ink-2">{rate.source.en}</span>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3">
                              {editing ? (
                                <input
                                  type="date"
                                  aria-label={`Date for ${label}`}
                                  value={rate.date}
                                  max={isoToday()}
                                  onChange={(e) => updateRate(crop.id, district.id, { date: e.target.value })}
                                  className={editBox}
                                />
                              ) : (
                                <DateCell date={rate.date} />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Save bar: always within reach while editing a long page */}
      {editing && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-200 bg-white/95 shadow-[0_-4px_20px_rgba(11,37,20,0.08)] backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <span className="flex items-center gap-2 text-sm font-medium text-ink">
              <span className={`h-2.5 w-2.5 rounded-full ${changed ? "bg-wheat-500" : "bg-brand-500"}`} />
              {changed ? "You have unsaved changes" : "Editing prices. No changes yet"}
            </span>
            <div className="ml-auto flex gap-2">{saveButtons}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function isoToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** The price date, plus how old it is; old prices are flagged so they get updated. */
function DateCell({ date }: { date: string }) {
  const days = Math.round((new Date(`${isoToday()}T00:00:00`).getTime() - new Date(`${date}T00:00:00`).getTime()) / 86_400_000);
  const age = days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
  const stale = days > STALE_DAYS;
  return (
    <span className="flex items-center gap-2">
      <span className="text-ink-2">{formatDate(date)}</span>
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${stale ? "bg-wheat-100 text-wheat-700" : "bg-brand-50 text-brand-700"}`}>
        {age}
      </span>
    </span>
  );
}
