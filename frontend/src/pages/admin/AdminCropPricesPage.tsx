import { useEffect, useState } from "react";

import { contentProblems, getContent, saveContent } from "../../api/adminClient";
import { errorMessage } from "../../api/client";
import { AdminPageHeader, Badge, btnPrimary, ErrorNotice, inputCls, LoadingBlocks, Panel, SavedNote } from "../../components/admin/ui";
import { PriceIcon } from "../../components/icons";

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

/** The daily price-update screen: a rate/source/date grid over crop_rates.json. */
export default function AdminCropPricesPage() {
  const [content, setContent] = useState<CropRatesContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    getContent(FILENAME)
      .then((data) => setContent(data as CropRatesContent))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  function updateRate(cropIndex: number, districtId: string, patch: Partial<CropRate>) {
    setContent((prev) => {
      if (!prev) return prev;
      const crops = prev.crops.map((crop, i) => {
        if (i !== cropIndex) return crop;
        return { ...crop, rates: { ...crop.rates, [districtId]: { ...crop.rates[districtId], ...patch } } };
      });
      return { ...prev, crops };
    });
    setSavedAt(null);
  }

  async function handleSave() {
    if (!content) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await saveContent(FILENAME, content);
      setContent(saved as CropRatesContent);
      setSavedAt(new Date());
    } catch (err) {
      const problems = contentProblems(err);
      setError(problems.length ? `Not saved: ${problems.join("; ")}` : errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const header = (
    <AdminPageHeader
      eyebrow="Daily update"
      title="Crop prices"
      intro="Update today's rate, source and date for each crop and district. Farmers see the change on their next request."
      actions={
        content && (
          <>
            <SavedNote at={savedAt} />
            <button type="button" onClick={handleSave} disabled={saving} className={btnPrimary}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        )
      }
    />
  );

  if (!content) {
    return (
      <div className="space-y-8">
        {header}
        {error ? <ErrorNotice>{error}</ErrorNotice> : <LoadingBlocks rows={3} />}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {header}
      {error && <ErrorNotice>{error}</ErrorNotice>}

      <div className="space-y-6">
        {content.crops.map((crop, cropIndex) => (
          <Panel
            key={crop.id}
            icon={PriceIcon}
            title={crop.name.en}
            action={<Badge tone="wheat">{crop.unit.en}</Badge>}
            bodyClassName=""
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-soil text-xs uppercase tracking-wide text-ink-3">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">District</th>
                    <th className="px-5 py-2.5 font-medium">Rate (Rs)</th>
                    <th className="px-5 py-2.5 font-medium">Source (English)</th>
                    <th className="px-5 py-2.5 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {content.districts.map((district) => {
                    const rate = crop.rates[district.id];
                    if (!rate) return null;
                    return (
                      <tr key={district.id}>
                        <td className="px-5 py-2.5 font-medium text-ink">{district.name.en}</td>
                        <td className="px-5 py-2.5">
                          <input
                            type="number"
                            inputMode="numeric"
                            aria-label={`${crop.name.en} rate in ${district.name.en}`}
                            value={rate.rate}
                            onChange={(e) => {
                              const value = Number(e.target.value);
                              if (!Number.isNaN(value)) updateRate(cropIndex, district.id, { rate: value });
                            }}
                            className={`w-32 tabular-nums ${inputCls}`}
                          />
                        </td>
                        <td className="px-5 py-2.5">
                          <input
                            type="text"
                            aria-label={`${crop.name.en} price source in ${district.name.en}`}
                            value={rate.source.en}
                            onChange={(e) =>
                              updateRate(cropIndex, district.id, { source: { ...rate.source, en: e.target.value } })
                            }
                            className={`w-full min-w-56 ${inputCls}`}
                          />
                        </td>
                        <td className="px-5 py-2.5">
                          <input
                            type="date"
                            aria-label={`${crop.name.en} price date in ${district.name.en}`}
                            value={rate.date}
                            onChange={(e) => updateRate(cropIndex, district.id, { date: e.target.value })}
                            className={inputCls}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
