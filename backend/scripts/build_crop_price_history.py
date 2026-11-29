"""One-off build step: turns the team's research spreadsheets into app/data/crop_price_history.json.

Not part of the running app - run by hand (needs pandas + openpyxl, which the app itself does
not depend on) whenever the source spreadsheets are updated with new verified figures:

    python scripts/build_crop_price_history.py "<path to the master workbook>" \
        "<path to the cotton/sugarcane/rice/dates/mango news workbook>" \
        "<path to the wheat news workbook>"

Only annual series with enough real history to forecast from go into the output (wheat,
cotton, sugarcane). Rice and dates stay on their existing static placeholder values in
crop_rates.json: the source spreadsheets have only a handful of observations for each, all
from a single year, so there is no trend to model - see Annual_Series's own note in the master
workbook ("n shows how thin the market data are... none of the market series meets that yet").
"""
import json
import re
import sys
from pathlib import Path

import pandas as pd

SEASON_PATTERN = re.compile(r"^(\d{4})-\d{2}$")

DATA_DIR = Path(__file__).resolve().parent.parent / "app" / "data"

# Cotton lint is traded by a 37.324 kg maund, not the usual 40 kg one.
COTTON_LINT_MAUND_KG = 37.324
STANDARD_MAUND_KG = 40.0


def _year_series(df: pd.DataFrame, year_col: str, value_col: str, n_col: str | None = None) -> list[dict]:
    """Rows with a real value, as plain {year, value[, n]} dicts, sorted by year."""
    rows = []
    for _, row in df.iterrows():
        year, value = row[year_col], row[value_col]
        if pd.isna(year) or pd.isna(value):
            continue
        entry = {"year": int(year), "value": round(float(value), 2)}
        if n_col:
            n = row.get(n_col)
            entry["n"] = int(n) if pd.notna(n) else 1
        rows.append(entry)
    rows.sort(key=lambda r: r["year"])
    return rows


def load_annual_series(master_path: str) -> pd.DataFrame:
    df = pd.read_excel(master_path, sheet_name="Annual_Series", header=3)
    df.columns = [
        "year", "wheat_support", "sugarcane_notified", "cotton_intervention",
        "wheat_market_avg", "wheat_n", "cotton_phutti_avg", "cotton_phutti_n",
        "cotton_lint_avg", "cotton_lint_n", "sugarcane_millpaid_avg", "sugarcane_millpaid_n",
        "paddy_avg", "paddy_n", "mango_avg", "mango_n",
        "dates_karachi_avg", "dates_karachi_n", "dates_dry_avg", "dates_dry_n",
    ]
    # Only real year rows: the sheet has "Total n" and note rows below the data.
    return df[pd.to_numeric(df["year"], errors="coerce").notna()].copy()


def load_khairpur_cotton(master_path: str) -> list[dict]:
    """KCA seasonal-average cotton price for Khairpur, 1999-00 to 2019-20 (Rs per 40 kg).

    Seasons are indexed by their first year (e.g. "1999-00" -> 1999), to roughly line up with
    the calendar-year Annual_Series figures that continue the series from 2020 onward.
    """
    df = pd.read_excel(master_path, sheet_name="KCA Cotton his rate (uzair)", header=1)
    df.columns = ["season", "hyderabad", "khairpur", "multan", "rahim_yar_khan", "sahiwal", "bahawalpur"]
    rows = []
    for _, row in df.iterrows():
        season, value = row["season"], row["khairpur"]
        if not isinstance(value, (int, float)) or not isinstance(season, str):
            continue
        match = SEASON_PATTERN.match(season.strip())
        if not match:
            continue
        rows.append({"year": int(match.group(1)), "value": round(float(value), 2)})
    rows.sort(key=lambda r: r["year"])
    return rows


def build(master_path: str) -> dict:
    annual = load_annual_series(master_path)

    wheat_government = _year_series(annual, "year", "wheat_support")
    wheat_market = _year_series(annual, "year", "wheat_market_avg", "wheat_n")

    sugarcane_government = _year_series(annual, "year", "sugarcane_notified")
    sugarcane_market = _year_series(annual, "year", "sugarcane_millpaid_avg", "sugarcane_millpaid_n")

    # Cotton lint is reported per 37.324 kg maund; convert to the Rs/40kg basis used everywhere
    # else so it can sit in the same series as phutti and the Khairpur seasonal-average table.
    cotton_lint = _year_series(annual, "year", "cotton_lint_avg", "cotton_lint_n")
    for row in cotton_lint:
        row["value"] = round(row["value"] / COTTON_LINT_MAUND_KG * STANDARD_MAUND_KG, 2)
    cotton_phutti = _year_series(annual, "year", "cotton_phutti_avg", "cotton_phutti_n")

    khairpur_seasonal = load_khairpur_cotton(master_path)
    # The Khairpur table ends at 2019-20; continue with the Sindh-wide phutti average from 2020
    # onward so the crop has one unbroken series up to the present instead of a 2019-era gap.
    cotton_khairpur = [{**r, "n": 1} for r in khairpur_seasonal if r["year"] < 2020] + [
        {"year": r["year"], "value": r["value"], "n": r["n"]} for r in cotton_phutti if r["year"] >= 2020
    ]

    return {
        "_note": (
            "Derived from the team's verified research spreadsheets by "
            "scripts/build_crop_price_history.py. Prices are Rs per 40 kg. 'government' series "
            "are official support/notified/intervention prices; 'market' series are averages of "
            "newspaper-reported observations, with n = number of observations behind that year's "
            "average. Regenerate this file (don't hand-edit it) when the spreadsheets change."
        ),
        "series": {
            "wheat": {"government": wheat_government, "market": wheat_market},
            "cotton": {"khairpur_seasonal": cotton_khairpur, "lint_national": cotton_lint},
            "sugarcane": {"government": sugarcane_government, "market": sugarcane_market},
        },
    }


def main() -> None:
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} <path to the master workbook> [other workbooks, unused for now]")
        raise SystemExit(1)
    history = build(sys.argv[1])
    out_path = DATA_DIR / "crop_price_history.json"
    out_path.write_text(json.dumps(history, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for crop, series in history["series"].items():
        for name, rows in series.items():
            years = [r["year"] for r in rows]
            print(f"{crop}.{name}: {len(rows)} points, {min(years)}-{max(years)}" if rows else f"{crop}.{name}: empty")
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()
