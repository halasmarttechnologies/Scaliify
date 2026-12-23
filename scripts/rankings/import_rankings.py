"""Turn the Tool Finder ranking spreadsheet into typed data for the code.

Usage (from the repo root):
    npm run rankings:import
    # = python scripts/rankings/import_rankings.py docs/tool-finder-rankings.xlsx shared/src/generated/toolRankings.ts

Sarah edits docs/tool-finder-rankings.xlsx (Rankings tab: rank 1-3 per
category, region and size band; Tools tab: demo or referral links). This
script validates every row against shared/src/toolCatalog.ts and writes the
generated TypeScript module. Anything unknown (a misspelt tool, a missing
combination) stops the import with a clear message, so a bad spreadsheet can
never reach the website.

Needs: pip install openpyxl
"""

import re
import sys
from pathlib import Path

try:
    import openpyxl
except ImportError:  # pragma: no cover - guidance for first-time use
    sys.exit("openpyxl is required: pip install openpyxl")

CATEGORIES = {"HRIS": "hris", "Recruiting (ATS)": "recruiting", "Performance": "performance", "Payroll / EOR": "payroll_eor"}
REGIONS = {"DACH": "region_dach", "UK & Europe": "region_uk_europe", "MENA": "region_mena", "Global": "region_global"}
SIZE_BANDS = {"1-100": "1-100", "101-999": "101-999", "1,000+": "1000+", "1000+": "1000+"}


def normalise(text):
    """Lower-case, unify dashes and drop spacing so 'D.vinci', 'd.Vinci ' and '1–100' match."""
    return re.sub(r"\s+", "", str(text).replace("\u2013", "-").replace("\u2014", "-")).lower()


def read_catalog(catalog_path):
    """id, name and category of every tool in shared/src/toolCatalog.ts."""
    source = Path(catalog_path).read_text(encoding="utf-8")
    tools = re.findall(r'id:\s*"([^"]+)",\s*name:\s*"([^"]+)",.*?category:\s*"([^"]+)"', source, re.S)
    if not tools:
        sys.exit(f"No tools found in {catalog_path}")
    return {normalise(name): {"id": tool_id, "name": name, "category": category} for tool_id, name, category in tools}


def main(xlsx_path, out_path, catalog_path="shared/src/toolCatalog.ts"):
    catalog = read_catalog(catalog_path)
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)
    errors, rows, seen = [], [], set()

    for line, cells in enumerate(wb["Rankings"].iter_rows(min_row=2, values_only=True), start=2):
        category_label, region_label, band_label, *ranks = (list(cells) + [None] * 7)[:6]
        if not category_label and not region_label:
            continue
        category = CATEGORIES.get(str(category_label).strip())
        region = REGIONS.get(str(region_label).strip())
        band = SIZE_BANDS.get(normalise(band_label))
        if not (category and region and band):
            errors.append(f"Rankings row {line}: unknown category/region/size band {category_label!r} / {region_label!r} / {band_label!r}")
            continue
        key = (category, region, band)
        if key in seen:
            errors.append(f"Rankings row {line}: {category_label} / {region_label} / {band_label} appears twice")
        seen.add(key)

        tool_ids = []
        for rank_cell in ranks:
            if rank_cell is None or str(rank_cell).strip() == "":
                continue
            tool = catalog.get(normalise(rank_cell))
            if not tool:
                errors.append(f"Rankings row {line}: '{rank_cell}' is not in the Tool Finder catalog (add it to shared/src/toolCatalog.ts first)")
                continue
            if tool["category"] != category:
                errors.append(f"Rankings row {line}: {tool['name']} is a {tool['category']} tool, not {category}")
            if tool["id"] in tool_ids:
                errors.append(f"Rankings row {line}: {tool['name']} is ranked twice")
            tool_ids.append(tool["id"])
        rows.append({"category": category, "region": region, "sizeBand": band, "tools": tool_ids})

    expected = {(c, r, b) for c in CATEGORIES.values() for r in REGIONS.values() for b in set(SIZE_BANDS.values())}
    for c, r, b in sorted(expected - seen):
        errors.append(f"Missing row for {c} / {r} / {b}")

    demo_urls = {}
    for line, cells in enumerate(wb["Tools"].iter_rows(min_row=2, values_only=True), start=2):
        name, link = cells[0], cells[6] if len(cells) > 6 else None
        if not name or not link:
            continue
        tool = catalog.get(normalise(name))
        if not tool:
            continue  # website-only tools (Shapes, Tellent) have no Tool Finder entry yet
        link = str(link).strip()
        if not link.startswith("https://"):
            errors.append(f"Tools row {line}: link for {name} must start with https://")
            continue
        demo_urls[tool["id"]] = link

    if errors:
        print("Import stopped. Fix these in the spreadsheet and run it again:", file=sys.stderr)
        for message in errors:
            print(f"  - {message}", file=sys.stderr)
        sys.exit(1)

    order = {"hris": 0, "recruiting": 1, "performance": 2, "payroll_eor": 3}
    region_order = list(REGIONS.values())
    band_order = ["1-100", "101-999", "1000+"]
    rows.sort(key=lambda r: (order[r["category"]], region_order.index(r["region"]), band_order.index(r["sizeBand"])))

    def ts_row(r):
        tools = ", ".join(f'"{t}"' for t in r["tools"])
        return f'  {{ category: "{r["category"]}", region: "{r["region"]}", sizeBand: "{r["sizeBand"]}", tools: [{tools}] }},'

    out = [
        "// GENERATED by scripts/rankings/import_rankings.py from docs/tool-finder-rankings.xlsx.",
        "// Do not edit by hand: change the spreadsheet, then run `npm run rankings:import`.",
        'import type { RankingRow } from "../toolRankings";',
        "",
        "export const RANKING_ROWS: RankingRow[] = [",
        *[ts_row(r) for r in rows],
        "];",
        "",
        "/** Demo or referral link per tool (Tools tab). Tools without one link to their website. */",
        "export const VENDOR_DEMO_URLS: Record<string, string> = {",
        *[f'  "{k}": "{v}",' for k, v in sorted(demo_urls.items())],
        "};",
        "",
    ]
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    Path(out_path).write_text("\n".join(out), encoding="utf-8", newline="\n")
    print(f"Wrote {len(rows)} ranking rows and {len(demo_urls)} demo links to {out_path}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
