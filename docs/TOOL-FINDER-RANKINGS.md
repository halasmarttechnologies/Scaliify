# Tool Finder rankings and demo links

The Tool Finder's tool order and "Book a demo" links come from one spreadsheet:
[`docs/tool-finder-rankings.xlsx`](tool-finder-rankings.xlsx).

| Tab | What it controls |
|---|---|
| **Rankings** | Rank 1–3 for every category (HRIS, Recruiting, Performance, Payroll / EOR) × region (DACH, UK & Europe, MENA, Global) × size band (1–100, 101–999, 1,000+): 48 rows |
| **Tools** | The demo or referral link per vendor (column G). A partner's own tracking link (it has `?…` parameters) is used exactly as supplied; a plain link gets scaliify UTM tags. Vendors without a link point to their website. |

## Updating after Sarah sends her version

1. Save her file over `docs/tool-finder-rankings.xlsx`.
2. Run `npm run rankings:import` (needs Python with `pip install openpyxl`).
   This regenerates `shared/src/generated/toolRankings.ts`. It stops with a list of problems
   (a misspelt or unknown tool, a tool in the wrong category, a missing row) and changes nothing until they are fixed.
3. Run `npm run verify`, then commit both files. CI checks that the generated file matches the spreadsheet.

A tool that is not in the Tool Finder yet must be added to `shared/src/toolCatalog.ts` first.

Partner links Sarah sends also go into `frontend/src/data/softwareTools.ts` (`websiteUrl`), so the logo grid on the home
page credits scaliify too.

## How the Tool Finder uses it

1. **The goal decides the questions** (`shared/src/toolFinderFlow.ts`):
   starting fresh or replacing an HRIS → all 9 questions; looking for an ATS → size, region, goal, recruiting, stack;
   improving performance → size, region, goal, growth, stack. Answers to skipped questions are cleared before scoring and are
   not listed in the lead email.
2. **The goal decides the category**: HRIS, Recruiting or Performance, so an ATS seeker only ever sees ATS tools.
3. **Region and size band pick the row** (`shared/src/rankedRecommendations.ts`). Several regions → DACH, then UK & Europe,
   then Global is used; MENA counts only when it is the sole region. An empty row (e.g. MENA recruiting) falls back to Global.
   Free places after the ranked tools go to the best-fitting tools of the same category.
4. **The order is Sarah's.** The feature-fit percentage explains each pick and is capped so rank 1 always shows the highest score.
5. **Also consider**: Bayzat "for your MENA entity" when MENA is one of several regions (HRIS); an EOR tool when payroll is
   global / EOR (HRIS); then the other tools of the category.

## Current state

- Rankings: draft taken from the current website catalog, waiting for Sarah's review. MENA recruiting and MENA performance
  are empty (they use the Global ranking until she fills them).
- Demo links verified for Factorial, Rippling, Flair, Teamtailor, Ashby, Greenhouse, Leapsome, Workmotion and ZEP. Personio,
  Bayzat, Deel, Gradar and D.vinci link to their websites until a referral or demo link is added.
- Size question: 1–100, 101–999, 1,000+. Saved results with the earlier four sizes still work (mapped onto the bands).
- Vendor sharing: optional, unticked box on the Tool Finder form; the lead email records the choice.
- Decisions to confirm with Sarah (each a small change): DACH + MENA together (today: DACH ranking + Bayzat as an extra pick),
  EOR add-on for global payroll (today: yes), Shapes and Tellent in the Tool Finder (today: not included).
