# From a sample dashboard to a recurring reporting workflow

**Excel Sales Dashboard Refresh · version 2.0.1 · December 1, 2026**

The original project demonstrated how HTML could present a fixed CRM dataset. This follow-up applies that idea to recurring Excel sales-opportunity reports from different businesses.

The reporting problem is: **turn recurring Excel sales-opportunity reports into an interactive HTML dashboard, with consistent KPIs and historical comparisons.** The intended benefit is less repeated report preparation and formatting, leaving more time for an analyst to investigate why results changed. Time savings have not been measured in a real-business pilot.

This directory is a public showcase of the results and development approach. It includes fictional demo outputs and checks for their browser-side logic. The reusable refresh engine, agent instructions and installable ZIP are distributed separately and are not included here. The HTML demos contain their own browser code and embedded fictional records; they are viewable outputs, not a way to refresh from new Excel files.

## What changed

The workflow now separates business-specific reporting rules from dashboard generation. An agent establishes the meaning of the data and saves a business profile. Python performs validation and calculations; the HTML provides the interactive presentation.

The saved profile specifies the filename/date pattern, worksheet, header row, field mappings, stage classifications, monetary measure, currency, number/date formats, fiscal start and closed-record correction policy. Businesses can use different headings and stages. Within one business, the agreed meanings must stay consistent across reports.

The workflow produces five files:

| Output | Purpose |
| --- | --- |
| `index.html` | Self-contained dashboard with KPIs, filters, searchable opportunity details and CSV export |
| `snapshot_history.csv` | The cumulative totals each dated report actually contained |
| `monthly_results.csv` | Closed results grouped by actual close month in the latest report |
| `closed_changes.csv` | Audit of permitted corrections to previously closed records |
| `refresh_report.json` | Selected source, reporting date, metric definition, source hashes and validation warnings |

## Explore three fictional businesses

Download a demo HTML file and open it in a browser, or clone/download this repository and open its `index.html` locally. GitHub's file viewer displays source text. All example businesses, people, opportunities and figures are fictional demonstration data; they are not employer records or customer deployments.

| Example | Reporting differences | November 30 result |
| --- | --- | --- |
| [Northstar Advisory](demos/northstar-advisory/index.html) | USD project fees; header row 1; typed Excel dates; calendar fiscal year | $163,056.13 won project fees; 16 won, 10 lost, 8 open; 61.5% win rate |
| [Harbor Equipment](demos/harbor-equipment/index.html) | EUR order value; header row 3; European text date/number formats; April fiscal start | €352,377.38 won order value; 18 won, 10 lost, 10 open; 64.3% win rate |
| [Cedar Software](demos/cedar-software/index.html) | GBP annual contract value; header row 6; U.S. text dates; July fiscal start; no region field | £166,278.17 won ACV; 20 won, 10 lost, 12 open; 66.7% win rate |

Each example retains an October 31 and November 30, 2026 snapshot. The monetary measures have different business meanings and currencies; their amounts should not be combined or compared as a ranking of businesses.

## Walkthrough: Cedar Software

1. Establish that `Annual value` is subscription annual contract value (ACV), not recognized revenue. Map `Closed won`, `Closed lost`, `Negotiation` and `Disqualified` to won, lost, open and excluded.
2. Process the October 31 report. It contains 36 opportunities, with £109,089.60 in won ACV, 12 wins, 6 losses, 16 open and 2 excluded records.
3. Add the November 30 report, retaining the earlier file unchanged, and run the refresh again.
4. The latest dashboard shows 44 opportunities: £166,278.17 in won ACV, 20 wins, 10 losses, 12 open and 2 excluded records.
5. Compare both snapshots. Won ACV increased £57,188.57 (52.42%). Win rate remained 66.7%, while average won ACV fell from £9,090.80 to £8,313.91.

All 36 earlier opportunity IDs remain present and all 18 previously closed records are unchanged in this example. Six earlier open opportunities became won, three became lost, and eight new opportunities were added. This makes the history internally consistent rather than merely generating unrelated monthly totals.

An analyst can then investigate the change in average deal size, which products contributed to the additional wins, or which owners hold the remaining open opportunities. The dashboard supports those questions; it does not determine their business causes.

## Definitions and filter behavior

| KPI | Definition |
| --- | --- |
| Won amount | Sum of the agreed amount field for won opportunities |
| Win rate | Won count divided by won plus lost count; excluded records are outside the denominator |
| Average won opportunity | Won amount divided by won count |
| Open opportunities | Open count in the latest snapshot, within selected dimensions |

Closed-period filters use actual close dates. Open count ignores that period filter. Monthly results respect owner, product and region but ignore the closed-period filter. Snapshot comparisons preserve the all-business totals and ignore dashboard filters. Search, stage selection and sorting affect the detail table and its export.

A difference between two cumulative snapshot totals is not necessarily sales in the intervening month: corrections can affect it. Monthly results and snapshot comparisons answer different questions. Only months containing closed records appear; an absent month is not represented as a verified zero.

## Validation and current evidence

The version 2.0.1 implementation passed 30 refresh regression cases covering the six example snapshots, deterministic reruns, monthly reconciliation, invalid inputs, preservation of prior outputs, history safeguards, audited corrections and standalone script execution.

Validation includes rejecting duplicate IDs, unknown stages, missing required headings or won amounts, invalid dates, negative or excessive-precision amounts, mixed currencies, disappearing prior opportunities and formulas/errors in raw reports. Changed or removed historical files stop the refresh. Previously closed records cannot change silently.

The packaged scripts were also run from separate temporary locations for all three businesses. An independent agent reconciled Cedar's results against both Excel workbooks, without importing the production calculation functions.

Non-browser JavaScript checks exercised KPI values, fiscal quarters, dimension filters, empty states, stage selection, sorting, CSV provenance and escaping. These checks used DOM stubs; they are not a visual browser review or evidence of every client/browser combination. [Validation summary](validation-summary.json) records the scope and limitations.

The original 30-case Excel/engine regression suite is not included in this showcase. To run the included checks against the three committed HTML demos, install Node.js 18 or later and run from the repository root:

```sh
node excel-refresh/tests/check_demos.mjs
```

This command uses Node's built-in modules and writes no files. It exercises the JavaScript embedded in each demo and reports three passing business groups. It does not execute the private Excel refresh engine or replace a manual browser review.

## Where this version fits—and its limits

- Designed for complete cumulative `.xlsx` snapshots, one row per opportunity, one flat worksheet and one currency per business profile. Earlier opportunities, including closed and excluded records, must remain in later snapshots.
- Suitable exports can have different row counts and column order. It does not join arbitrary worksheets, ingest rolling-window or incremental feeds, or repair arbitrary spreadsheets.
- The four KPI formulas are fixed. Business definitions still require an informed person; ACV, bookings, order value and recognized revenue are not interchangeable.
- It refreshes when run. Dropping a file into a folder alone does not update an existing HTML file. Scheduling and unattended operation need separate infrastructure.
- Forecasting, semantic-model connections, authentication and hosting are not included. Historical comparisons do not constitute a forecast.
- Python 3.10+ and openpyxl 3.1.x are required to generate reports. Tests used Python 3.12.16 and openpyxl 3.1.5. A JavaScript-enabled browser is enough to view the completed HTML.
- HTML embeds opportunity details. Private reports and dashboards should be kept outside this public repository and shared only with their intended audience.
- Evidence currently comes from fictional inputs. A real-business pilot, measured time savings, large-data performance benchmarking and visual browser review remain future work.

## Next development step

The proposed companion workflow would query approved measures from a Power BI semantic model and generate a dashboard from those results. That connection, its permissions and its filter behavior have not been implemented or validated in this release.

[Return to the original CRM dashboard project](../README.md).
