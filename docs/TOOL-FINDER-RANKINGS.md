# Tool Finder rankings and demo links

The Tool Finder's tool order and "Book a demo" links come from one spreadsheet:
[`docs/tool-finder-rankings.xlsx`](tool-finder-rankings.xlsx).

| Tab | What it controls |
|---|---|
| **Rankings** | Rank 1–3 for every category (HRIS, Recruiting, Performance, Payroll / EOR) × region (DACH, UK & Europe, MENA, Global) × size band (1–100, 101–999, 1,000+): 48 rows |
| **Tools** | The demo or referral link per vendor (column G). UTM tags are added automatically. Vendors without a link point to their website. |

## Updating after Sarah sends her version

1. Save her file over `docs/tool-finder-rankings.xlsx`.
2. Run `npm run rankings:import` (needs Python with `pip install openpyxl`).
   This regenerates `shared/src/generated/toolRankings.ts`. It stops with a list of problems
   (a misspelt or unknown tool, a tool in the wrong category, a missing row) and changes nothing until they are fixed.
3. Run `npm run verify`, then commit both files. CI checks that the generated file matches the spreadsheet.

A tool that is not in the Tool Finder yet must be added to `shared/src/toolCatalog.ts` first.

## Current state

- Rankings: draft taken from the current website catalog, waiting for Sarah's review. MENA recruiting and MENA performance are empty.
- Demo links verified on the vendors' sites for Factorial, Rippling, Flair, Teamtailor, Ashby, Greenhouse, Leapsome, Workmotion and ZEP. Personio, Bayzat, Deel, Gradar and D.vinci link to their websites until a referral or demo link is added.
- Size bands: 1–100, 101–999, 1,000+ (as agreed in the client call). Until the size question switches to these bands, the wizard's answers map as 1–25 and 26–100 → 1–100, 101–500 → 101–999, 500+ → 1,000+.
- Vendor sharing: the Tool Finder form has an optional, unticked "share my details with the recommended vendors" box; the lead email records the choice. Only leads who ticked it may be passed to vendors.
- The ranking table is read by the code (`getRanking`) but the results are still ordered by the scoring engine; switching the order to the ranking table is the next Tool Finder step (goal-based questions + ranked results).
