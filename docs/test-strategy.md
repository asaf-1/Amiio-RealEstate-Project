# Portfolio QA Lab Test Strategy

## Objective
Demonstrate how a QA engineer would validate an AI-enabled real-estate operations product across dashboards, APIs, documents, and data integrity.

## Critical Flows
1. Dashboard KPIs reconcile to source leases and quarterly financials.
2. Asset pages show the correct tenants, rent roll, maintenance items, and covenant status.
3. Document extraction displays parsed fields next to source evidence and flags low-confidence outputs.
4. AI answers stay grounded in portfolio data and do not contradict source documents.
5. Audit findings expose broken totals, missing metadata, duplicate entities, and stale cached metrics.

## High-Risk Areas
1. Cached dashboard values drifting away from the lease and finance records.
2. OCR or extraction errors on scanned lease dates causing false expiry alerts.
3. AI summaries using reported metrics instead of validated calculations.
4. Compliance logic evaluating stale covenant ratios or missing insurance metadata.
5. Duplicate tenant records breaking rollups, search, and alert assignment.

## Automation Split
1. Automate API contract checks for `/api/overview`, `/api/assets/:id`, `/api/audit`, and `/api/ai/query`.
2. Automate calculation checks for occupancy, NOI, expiry windows, and alert thresholds.
3. Automate regression checks for known defects so the demo visibly supports bug prevention.
4. Keep manual testing for PDF rendering, ambiguous extraction review, and visual layout quality.

## Suggested Interview Walkthrough
1. Open the dashboard and explain the portfolio KPIs.
2. Drill into Summit Point Plaza or Crescent Tech Park and point out how QA catches mismatches.
3. Open the HZN lease abstract and show extracted-vs-source validation.
4. Ask the AI panel why NOI dropped and highlight the evidence-backed response.
5. End on the QA Audit page and the SQL checks to show system-level validation.
