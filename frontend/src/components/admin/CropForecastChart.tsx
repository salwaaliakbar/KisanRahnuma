import { useState } from "react";

import type { CropForecastItem } from "../../types/admin";

const WIDTH = 560;
const HEIGHT = 160;
const PAD = { top: 16, right: 16, bottom: 24, left: 44 };

/** History (solid brand line) + next-season forecast range (dashed projection, gold range bar).
 * A single series needs no legend - the chart title already names it (dataviz skill). */
export default function CropForecastChart({ item }: { item: CropForecastItem }) {
  const [hover, setHover] = useState<{ x: number; y: number; label: string } | null>(null);

  const years = [...item.history.map((p) => p.year), item.target_year];
  const values = [...item.history.map((p) => p.value), item.low, item.high];
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  const minValue = Math.min(...values) * 0.92;
  const maxValue = Math.max(...values) * 1.08;

  const x = (year: number) => PAD.left + ((year - minYear) / (maxYear - minYear || 1)) * (WIDTH - PAD.left - PAD.right);
  const y = (value: number) => HEIGHT - PAD.bottom - ((value - minValue) / (maxValue - minValue || 1)) * (HEIGHT - PAD.top - PAD.bottom);

  const historyPath = item.history.map((p) => `${x(p.year)},${y(p.value)}`).join(" ");
  const lastHistory = item.history.at(-1);
  const forecastMid = (item.low + item.high) / 2;
  const projectedPath = lastHistory ? `${x(lastHistory.year)},${y(lastHistory.value)} ${x(item.target_year)},${y(forecastMid)}` : "";

  const yTicks = [minValue, (minValue + maxValue) / 2, maxValue];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label={`${item.label} price history and forecast`}>
        {yTicks.map((value) => (
          <line key={value} x1={PAD.left} x2={WIDTH - PAD.right} y1={y(value)} y2={y(value)} stroke="var(--color-line)" strokeWidth={1} />
        ))}
        {yTicks.map((value) => (
          <text key={value} x={PAD.left - 8} y={y(value)} textAnchor="end" dominantBaseline="middle" className="fill-ink-3 text-[9px]">
            {Math.round(value).toLocaleString()}
          </text>
        ))}

        {/* historical series */}
        <polyline points={historyPath} fill="none" stroke="var(--color-brand-700)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {item.history.map((p) => (
          <circle
            key={p.year}
            cx={x(p.year)}
            cy={y(p.value)}
            r={hover?.label === `${p.year}` ? 5 : 3}
            fill="var(--color-brand-700)"
            onMouseEnter={() => setHover({ x: x(p.year), y: y(p.value), label: `${p.year}` })}
            onMouseLeave={() => setHover(null)}
          />
        ))}

        {/* projection to next season */}
        {lastHistory && <polyline points={projectedPath} fill="none" stroke="var(--color-brand-500)" strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" />}

        {/* forecast range for the target year */}
        <line x1={x(item.target_year)} x2={x(item.target_year)} y1={y(item.low)} y2={y(item.high)} stroke="var(--color-wheat-500)" strokeWidth={4} strokeLinecap="round" />
        <circle
          cx={x(item.target_year)}
          cy={y(forecastMid)}
          r={hover?.label === "forecast" ? 6 : 4}
          fill="var(--color-wheat-700)"
          onMouseEnter={() => setHover({ x: x(item.target_year), y: y(forecastMid), label: "forecast" })}
          onMouseLeave={() => setHover(null)}
        />

        {[minYear, item.target_year].map((yr) => (
          <text key={yr} x={x(yr)} y={HEIGHT - 6} textAnchor="middle" className="fill-ink-3 text-[9px]">
            {yr}
          </text>
        ))}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute rounded-md border border-line bg-white px-2 py-1 text-xs shadow-md"
          style={{ left: `${(hover.x / WIDTH) * 100}%`, top: `${(hover.y / HEIGHT) * 100}%`, transform: "translate(-50%, -130%)" }}
        >
          {hover.label === "forecast" ? (
            <>
              <div className="font-semibold text-wheat-700">{item.target_year} forecast</div>
              <div className="text-ink-2">
                Rs {Math.round(item.low).toLocaleString()} – {Math.round(item.high).toLocaleString()}
              </div>
            </>
          ) : (
            <div className="font-medium text-ink">
              {hover.label}: Rs {Math.round(item.history.find((p) => `${p.year}` === hover.label)?.value ?? 0).toLocaleString()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
