-- Validation queries for the demo schema.
-- The report date is pinned to the app's seeded reporting date: 2026-04-06.

SELECT
  a.id,
  a.name,
  ROUND(1.0 * SUM(l.rentable_sf) / a.gla * 100, 1) AS calculated_occupancy
FROM assets a
JOIN leases l ON l.asset_id = a.id
WHERE '2026-04-06' BETWEEN l.start_date AND l.end_date
GROUP BY a.id, a.name, a.gla;

SELECT
  asset_id,
  quarter,
  reported_noi,
  income - expenses AS calculated_noi
FROM quarterly_financials
WHERE reported_noi <> income - expenses;

SELECT
  a.name AS asset_name,
  t.name AS tenant_name,
  l.suite,
  l.end_date
FROM leases l
JOIN assets a ON a.id = l.asset_id
JOIN tenants t ON t.id = l.tenant_id
WHERE l.end_date BETWEEN '2026-04-06' AND '2026-07-05'
ORDER BY l.end_date;

SELECT
  a.name AS asset_name,
  t.name AS tenant_name,
  l.id AS lease_id
FROM leases l
JOIN assets a ON a.id = l.asset_id
JOIN tenants t ON t.id = l.tenant_id
WHERE '2026-04-06' BETWEEN l.start_date AND l.end_date
  AND l.insurance_expiry IS NULL;

SELECT
  LOWER(REPLACE(name, ' ', '')) AS normalized_name,
  tax_id,
  COUNT(*) AS record_count
FROM tenants
GROUP BY LOWER(REPLACE(name, ' ', '')), tax_id
HAVING COUNT(*) > 1;
