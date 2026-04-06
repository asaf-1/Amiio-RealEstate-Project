# Sample Bug Reports

## 1. Lease abstract shows the wrong end date
- Title: HZN Analytics lease abstract displays 2027 end date instead of 2026
- Environment: Local demo, Chrome 123, Windows 11
- Severity: High
- Steps:
  1. Open Documents.
  2. Select `Harbor Center - HZN Analytics Lease Abstract.pdf`.
  3. Compare the extracted `leaseEnd` value to the source excerpt.
- Expected: Extracted date matches the signed lease text.
- Actual: Extraction shows `2027-06-30` while the source text states `30 June 2026`.

## 2. Reported NOI does not reconcile
- Title: Summit Point Plaza reported NOI exceeds validated NOI by 12,500
- Environment: API data shown in QA Audit page
- Severity: High
- Steps:
  1. Open QA Audit.
  2. Find the Summit Point Plaza NOI issue.
  3. Compare reported NOI with `income - expenses`.
- Expected: Reported NOI equals validated NOI.
- Actual: Reported NOI is `412,000`; validated NOI is `399,500`.

## 3. Active lease is missing compliance metadata
- Title: Beacon Physical Therapy lease has null insurance expiry
- Environment: Asset drilldown and audit feed
- Severity: Medium
- Steps:
  1. Open the Summit Point Plaza asset page.
  2. Review the Beacon Physical Therapy lease row.
  3. Check the QA Audit page for the matching finding.
- Expected: Active leases carry insurance expiry metadata.
- Actual: Insurance expiry is blank, but the lease remains active and affects alerts.
