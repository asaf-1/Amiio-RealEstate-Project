const REPORTING_DATE = '2026-04-06';

const assets = [
  { id: 'asset-101', name: 'Harbor Center', city: 'Boston, MA', type: 'Office', gla: 120000, sponsor: 'Northline Capital', manager: 'Evelyn Tran', reportedOccupancy: 91.7, covenantThreshold: 1.25, covenantRatio: 1.31, notes: 'Core downtown office with strong biotech tenancy.' },
  { id: 'asset-102', name: 'Summit Point Plaza', city: 'Dallas, TX', type: 'Retail / Medical', gla: 95000, sponsor: 'Redwood Income Partners', manager: 'Marcus Hale', reportedOccupancy: 86.3, covenantThreshold: 1.25, covenantRatio: 1.18, notes: 'Neighborhood center with lender covenant pressure.' },
  { id: 'asset-103', name: 'Rivergate Logistics', city: 'Atlanta, GA', type: 'Industrial', gla: 150000, sponsor: 'Axis Warehousing REIT', manager: 'Priya Ghosh', reportedOccupancy: 95.3, covenantThreshold: 1.2, covenantRatio: 1.42, notes: 'High-performing logistics park with concentrated tenant exposure.' },
  { id: 'asset-104', name: 'Crescent Tech Park', city: 'Denver, CO', type: 'Office', gla: 102000, sponsor: 'Northline Capital', manager: 'Leo Mendez', reportedOccupancy: 82.0, covenantThreshold: 1.25, covenantRatio: 1.27, notes: 'Value-add office park with recent move-out and backfill risk.' },
  { id: 'asset-105', name: 'Midtown Exchange', city: 'Chicago, IL', type: 'Mixed-Use', gla: 128000, sponsor: 'Cityline Holdings', manager: 'Ava Sinclair', reportedOccupancy: 88.3, covenantThreshold: 1.2, covenantRatio: 1.33, notes: 'Stable mixed-use asset with balanced retail and flex tenancy.' }
];

const tenants = [
  { id: 'tenant-001', name: 'BlueWave Bio', sector: 'Life Sciences', risk: 'Low', taxId: '91-2203411' },
  { id: 'tenant-002', name: 'Red Cedar Law', sector: 'Legal', risk: 'Low', taxId: '84-1183202' },
  { id: 'tenant-003', name: 'HZN Analytics', sector: 'AI / Data', risk: 'Medium', taxId: '11-5521880' },
  { id: 'tenant-004', name: 'Meridian Title', sector: 'Professional Services', risk: 'Low', taxId: '73-1839072' },
  { id: 'tenant-005', name: 'Seven Hill Studios', sector: 'Media', risk: 'Medium', taxId: '64-7701148' },
  { id: 'tenant-006', name: 'Solstice Retail Group', sector: 'Retail', risk: 'Medium', taxId: '45-2001904' },
  { id: 'tenant-007', name: 'Pine & Vale Cafe', sector: 'Food and Beverage', risk: 'Medium', taxId: '95-5301182' },
  { id: 'tenant-008', name: 'Beacon Physical Therapy', sector: 'Healthcare', risk: 'Low', taxId: '20-4821019' },
  { id: 'tenant-009', name: 'Anchor Fitness', sector: 'Fitness', risk: 'Medium', taxId: '10-6518128' },
  { id: 'tenant-010', name: 'North Peak Logistics', sector: 'Logistics', risk: 'Medium', taxId: '98-4401121' },
  { id: 'tenant-011', name: 'NorthPeak Logistics', sector: 'Logistics', risk: 'Medium', taxId: '98-4401121' },
  { id: 'tenant-012', name: 'GreenLine Solar', sector: 'Energy', risk: 'Low', taxId: '33-7431102' },
  { id: 'tenant-013', name: 'Ledger Works', sector: 'Finance Ops', risk: 'Low', taxId: '51-1993408' },
  { id: 'tenant-014', name: 'Lattice AI', sector: 'AI Infrastructure', risk: 'Low', taxId: '27-9110042' },
  { id: 'tenant-015', name: 'Mesa Medical', sector: 'Healthcare', risk: 'Low', taxId: '75-1203991' }
];

const leases = [
  { id: 'lease-101', assetId: 'asset-101', tenantId: 'tenant-001', suite: 'Suite 510', rentableSf: 32000, annualRent: 1152000, monthlyRent: 96000, startDate: '2023-01-01', endDate: '2028-12-31', insuranceExpiry: '2026-12-31' },
  { id: 'lease-102', assetId: 'asset-101', tenantId: 'tenant-002', suite: 'Suite 300', rentableSf: 27000, annualRent: 864000, monthlyRent: 72000, startDate: '2022-07-01', endDate: '2027-03-31', insuranceExpiry: '2026-10-31' },
  { id: 'lease-103', assetId: 'asset-101', tenantId: 'tenant-003', suite: 'Suite 210', rentableSf: 21000, annualRent: 714000, monthlyRent: 59500, startDate: '2023-07-01', endDate: '2026-06-30', insuranceExpiry: '2026-07-10', sourceDocumentId: 'doc-lease-001' },
  { id: 'lease-104', assetId: 'asset-101', tenantId: 'tenant-004', suite: 'Suite 120', rentableSf: 16000, annualRent: 480000, monthlyRent: 40000, startDate: '2024-01-01', endDate: '2027-09-30', insuranceExpiry: '2026-11-15' },
  { id: 'lease-105', assetId: 'asset-101', tenantId: 'tenant-005', suite: 'Suite 640', rentableSf: 14000, annualRent: 378000, monthlyRent: 31500, startDate: '2025-01-01', endDate: '2028-06-30', insuranceExpiry: '2026-12-20' },
  { id: 'lease-201', assetId: 'asset-102', tenantId: 'tenant-006', suite: 'Retail A', rentableSf: 28000, annualRent: 672000, monthlyRent: 56000, startDate: '2022-05-01', endDate: '2029-04-30', insuranceExpiry: '2026-08-31' },
  { id: 'lease-202', assetId: 'asset-102', tenantId: 'tenant-007', suite: 'Retail C', rentableSf: 12000, annualRent: 288000, monthlyRent: 24000, startDate: '2024-02-01', endDate: '2027-11-30', insuranceExpiry: '2026-09-15' },
  { id: 'lease-203', assetId: 'asset-102', tenantId: 'tenant-008', suite: 'Medical 2', rentableSf: 18000, annualRent: 468000, monthlyRent: 39000, startDate: '2021-06-01', endDate: '2026-05-15', insuranceExpiry: null },
  { id: 'lease-204', assetId: 'asset-102', tenantId: 'tenant-009', suite: 'Fitness 1', rentableSf: 24000, annualRent: 576000, monthlyRent: 48000, startDate: '2023-03-01', endDate: '2030-01-31', insuranceExpiry: '2026-10-10' },
  { id: 'lease-301', assetId: 'asset-103', tenantId: 'tenant-010', suite: 'Warehouse North', rentableSf: 62000, annualRent: 930000, monthlyRent: 77500, startDate: '2022-01-01', endDate: '2028-08-31', insuranceExpiry: '2026-12-31' },
  { id: 'lease-302', assetId: 'asset-103', tenantId: 'tenant-012', suite: 'Warehouse South', rentableSf: 24000, annualRent: 360000, monthlyRent: 30000, startDate: '2023-01-01', endDate: '2027-12-31', insuranceExpiry: '2026-08-15' },
  { id: 'lease-303', assetId: 'asset-103', tenantId: 'tenant-013', suite: 'Flex 110', rentableSf: 18000, annualRent: 252000, monthlyRent: 21000, startDate: '2024-05-01', endDate: '2026-10-31', insuranceExpiry: '2026-12-15' },
  { id: 'lease-304', assetId: 'asset-103', tenantId: 'tenant-011', suite: 'Warehouse East', rentableSf: 39000, annualRent: 585000, monthlyRent: 48750, startDate: '2024-06-01', endDate: '2026-06-20', insuranceExpiry: '2026-07-01' },
  { id: 'lease-401', assetId: 'asset-104', tenantId: 'tenant-014', suite: 'Building A', rentableSf: 36000, annualRent: 1224000, monthlyRent: 102000, startDate: '2022-08-01', endDate: '2027-06-30', insuranceExpiry: '2026-11-01' },
  { id: 'lease-402', assetId: 'asset-104', tenantId: 'tenant-015', suite: 'Building C', rentableSf: 17000, annualRent: 510000, monthlyRent: 42500, startDate: '2023-05-15', endDate: '2028-05-31', insuranceExpiry: '2026-12-31' },
  { id: 'lease-403', assetId: 'asset-104', tenantId: 'tenant-003', suite: 'Building B', rentableSf: 16000, annualRent: 496000, monthlyRent: 41333, startDate: '2025-02-01', endDate: '2027-12-31', insuranceExpiry: '2026-09-30' },
  { id: 'lease-404', assetId: 'asset-104', tenantId: 'tenant-004', suite: 'Building D', rentableSf: 12000, annualRent: 348000, monthlyRent: 29000, startDate: '2024-09-01', endDate: '2028-04-30', insuranceExpiry: '2026-12-01' },
  { id: 'lease-501', assetId: 'asset-105', tenantId: 'tenant-005', suite: 'Creative 2', rentableSf: 23000, annualRent: 621000, monthlyRent: 51750, startDate: '2023-10-01', endDate: '2027-08-31', insuranceExpiry: '2026-10-20' },
  { id: 'lease-502', assetId: 'asset-105', tenantId: 'tenant-009', suite: 'Anchor West', rentableSf: 29000, annualRent: 783000, monthlyRent: 65250, startDate: '2022-04-01', endDate: '2029-10-31', insuranceExpiry: '2026-08-01' },
  { id: 'lease-503', assetId: 'asset-105', tenantId: 'tenant-001', suite: 'Lab 5', rentableSf: 18000, annualRent: 540000, monthlyRent: 45000, startDate: '2024-03-01', endDate: '2028-02-29', insuranceExpiry: '2026-11-20' },
  { id: 'lease-504', assetId: 'asset-105', tenantId: 'tenant-006', suite: 'Retail 1', rentableSf: 22000, annualRent: 594000, monthlyRent: 49500, startDate: '2024-05-01', endDate: '2027-07-31', insuranceExpiry: '2026-10-05' },
  { id: 'lease-505', assetId: 'asset-105', tenantId: 'tenant-007', suite: 'Retail 3', rentableSf: 21000, annualRent: 504000, monthlyRent: 42000, startDate: '2022-09-01', endDate: '2027-12-31', insuranceExpiry: '2026-12-10' }
];

const financials = [
  { assetId: 'asset-101', quarter: '2025-Q4', income: 1020000, expenses: 355000, reportedNoi: 665000, occupancySnapshot: 91.7, commentary: 'Stable quarter before capital repair work.' },
  { assetId: 'asset-101', quarter: '2026-Q1', income: 998000, expenses: 448000, reportedNoi: 550000, occupancySnapshot: 91.7, commentary: 'HVAC failure increased repair spend by 98,450.' },
  { assetId: 'asset-102', quarter: '2025-Q4', income: 735000, expenses: 301000, reportedNoi: 434000, occupancySnapshot: 86.3, commentary: 'Holiday season drove steady foot traffic.' },
  { assetId: 'asset-102', quarter: '2026-Q1', income: 722000, expenses: 322500, reportedNoi: 412000, occupancySnapshot: 86.3, commentary: 'Rent concession and covenant pressure reduced cash flow.' },
  { assetId: 'asset-103', quarter: '2025-Q4', income: 510000, expenses: 171000, reportedNoi: 339000, occupancySnapshot: 95.3, commentary: 'Operating leverage remained strong.' },
  { assetId: 'asset-103', quarter: '2026-Q1', income: 524000, expenses: 169000, reportedNoi: 355000, occupancySnapshot: 95.3, commentary: 'Throughput fees increased with higher logistics volume.' },
  { assetId: 'asset-104', quarter: '2025-Q4', income: 818000, expenses: 284000, reportedNoi: 534000, occupancySnapshot: 82.0, commentary: 'Pre-roll occupancy still included one pending move-out.' },
  { assetId: 'asset-104', quarter: '2026-Q1', income: 676000, expenses: 301000, reportedNoi: 375000, occupancySnapshot: 82.0, commentary: 'Vacancy backfill lag drove the NOI drop.' },
  { assetId: 'asset-105', quarter: '2025-Q4', income: 877000, expenses: 346000, reportedNoi: 531000, occupancySnapshot: 88.3, commentary: 'Broad-based performance across retail and creative uses.' },
  { assetId: 'asset-105', quarter: '2026-Q1', income: 884000, expenses: 352000, reportedNoi: 532000, occupancySnapshot: 88.3, commentary: 'Incremental retail uplift offset expense inflation.' }
];

const maintenanceItems = [
  { id: 'maint-001', assetId: 'asset-101', title: 'Replace rooftop HVAC unit', status: 'Open', priority: 'High', owner: 'FreshAir Mechanical', dueDate: '2026-04-18' },
  { id: 'maint-002', assetId: 'asset-102', title: 'Parking lot striping refresh', status: 'Scheduled', priority: 'Medium', owner: 'StripePro', dueDate: '2026-04-25' },
  { id: 'maint-003', assetId: 'asset-103', title: 'Dock door sensor calibration', status: 'Closed', priority: 'Low', owner: 'Axis Maintenance', dueDate: '2026-03-12' },
  { id: 'maint-004', assetId: 'asset-104', title: 'Lobby build-out punch list', status: 'Open', priority: 'Medium', owner: 'Mile High Interiors', dueDate: '2026-04-29' },
  { id: 'maint-005', assetId: 'asset-105', title: 'Elevator inspection renewal', status: 'Open', priority: 'High', owner: 'CityLift', dueDate: '2026-04-12' }
];

const documents = [
  { id: 'doc-lease-001', assetId: 'asset-101', type: 'Lease PDF', title: 'Harbor Center - HZN Analytics Lease Abstract.pdf', uploadedAt: '2026-03-18', extractionConfidence: 0.74, extractedFields: { tenant: 'HZN Analytics', suite: 'Suite 210', rentableSf: 21000, leaseStart: '2023-07-01', leaseEnd: '2027-06-30', annualRent: 714000 }, sourceHighlights: ['Clause 1.4 identifies Suite 210 totaling 21,000 rentable square feet.', 'Section 2.1 states the term ends on 30 June 2026.', 'Schedule B lists annual base rent of $714,000.'], sourceText: 'LEASE ABSTRACT\nAsset: Harbor Center\nTenant: HZN Analytics\nPremises: Suite 210 totaling 21,000 rentable square feet\nTerm Commencement: 01 July 2023\nTerm Expiration: 30 June 2026\nAnnual Base Rent: $714,000\nObservation: scanned footer overlaps the year field on the final page.' },
  { id: 'doc-invoice-002', assetId: 'asset-101', type: 'Invoice PDF', title: 'Harbor Center - HVAC Invoice Q1.pdf', uploadedAt: '2026-02-14', extractionConfidence: 0.96, extractedFields: { vendor: 'FreshAir Mechanical', invoiceDate: '2026-02-11', invoiceAmount: 98450, workOrder: 'HVAC-4471', category: 'Emergency HVAC repair' }, sourceHighlights: ['Invoice total reads $98,450.', 'Narrative states compressor failure in the main rooftop unit.', 'Work order reference is HVAC-4471.'], sourceText: 'SERVICE INVOICE\nVendor: FreshAir Mechanical\nInvoice Date: 11 February 2026\nWork Order: HVAC-4471\nDescription: Emergency rooftop compressor replacement and controls reset\nAmount Due: $98,450\nAsset: Harbor Center' },
  { id: 'doc-report-003', assetId: 'asset-102', type: 'Compliance Report', title: 'Summit Point Plaza - Covenant Report.pdf', uploadedAt: '2026-03-31', extractionConfidence: 0.91, extractedFields: { covenant: 'Debt Service Coverage Ratio', reportedRatio: 1.18, minimumRequired: 1.25, nextTestDate: '2026-06-30', status: 'Watch list / breach risk' }, sourceHighlights: ['Current DSCR is 1.18x versus a 1.25x minimum.', 'Borrower must cure or explain before 30 June 2026.', 'One retail tenant is flagged for short-term rollover.'], sourceText: 'LENDER COVENANT SUMMARY\nAsset: Summit Point Plaza\nCurrent DSCR: 1.18x\nMinimum DSCR: 1.25x\nNext Compliance Test Date: 30 June 2026\nStatus: Watch list / breach risk\nCommentary: Beacon Physical Therapy lease rollover remains unresolved.' }
];

const qaPack = {
  criticalFlows: [
    'Dashboard totals reconcile to lease and quarterly financial source tables.',
    'Asset detail pages render the correct tenants, leases, rent roll, and maintenance items.',
    'Document extraction shows source evidence beside parsed fields and flags low-confidence values.',
    'AI answers remain grounded in source data and cite supporting records.',
    'Audit findings expose broken totals, missing data, and duplicate entities before release.'
  ],
  riskyAreas: [
    'Cached dashboard metrics drifting away from live lease or finance data.',
    'Entity duplication across structured and unstructured sources.',
    'Date extraction errors from scanned PDFs causing false expiry alerts.',
    'AI summaries using reported metrics instead of validated calculations.',
    'Compliance thresholds being evaluated against stale covenant inputs.'
  ],
  automationSplit: [
    'Automate: API contracts, KPI calculations, alert logic, AI response grounding, and regression snapshots.',
    'Manual: document edge cases, layout regressions, ambiguous OCR scenarios, and bug-report evidence capture.'
  ],
  bugReports: [
    { id: 'bug-001', title: 'Lease abstract shows 2027 end date instead of source-backed 2026 date', severity: 'High', environment: 'Local demo / Chrome 123 / Windows 11', expected: 'Extracted lease end should match the source text on the lease abstract.', actual: 'Document panel shows 2027-06-30 while the source excerpt states 30 June 2026.', steps: ['Open Documents.', 'Select "Harbor Center - HZN Analytics Lease Abstract.pdf".', 'Compare extracted fields against the source excerpt.'] },
    { id: 'bug-002', title: 'Summit Point Plaza reported NOI does not equal income minus expenses', severity: 'High', environment: 'API / GET /api/audit', expected: 'Reported NOI should equal quarterly income minus quarterly expenses.', actual: 'Q1 2026 reported NOI is 412,000 while the underlying calculation is 399,500.', steps: ['Open the QA Audit page.', 'Locate the Summit Point Plaza NOI validation finding.', 'Compare the reported and calculated NOI values.'] },
    { id: 'bug-003', title: 'Beacon Physical Therapy lease is missing insurance expiry metadata', severity: 'Medium', environment: 'API / lease data / compliance alerts', expected: 'Active lease records should include valid insurance expiry dates.', actual: 'Lease 203 has a null insurance expiry and still appears active.', steps: ['Open the Asset view for Summit Point Plaza.', 'Inspect the lease table for Beacon Physical Therapy.', 'Observe the blank insurance expiry field and matching audit finding.'] }
  ]
};

const sqlChecks = [
  { id: 'sql-001', label: 'Occupancy check', sql: "SELECT a.id, a.name, ROUND(1.0 * SUM(l.rentable_sf) / a.gla * 100, 1) AS calculated_occupancy\nFROM assets a\nJOIN leases l ON l.asset_id = a.id\nWHERE '2026-04-06' BETWEEN l.start_date AND l.end_date\nGROUP BY a.id, a.name, a.gla;" },
  { id: 'sql-002', label: 'NOI validation', sql: 'SELECT asset_id, quarter, reported_noi, income - expenses AS calculated_noi\nFROM quarterly_financials\nWHERE reported_noi <> income - expenses;' },
  { id: 'sql-003', label: 'Expiring leases in 90 days', sql: "SELECT a.name AS asset_name, t.name AS tenant_name, l.suite, l.end_date\nFROM leases l\nJOIN assets a ON a.id = l.asset_id\nJOIN tenants t ON t.id = l.tenant_id\nWHERE l.end_date BETWEEN '2026-04-06' AND '2026-07-05'\nORDER BY l.end_date;" },
  { id: 'sql-004', label: 'Duplicate tenants by normalized name / tax ID', sql: "SELECT LOWER(REPLACE(name, ' ', '')) AS normalized_name, tax_id, COUNT(*) AS record_count\nFROM tenants\nGROUP BY LOWER(REPLACE(name, ' ', '')), tax_id\nHAVING COUNT(*) > 1;" }
];

module.exports = { REPORTING_DATE, assets, tenants, leases, financials, maintenanceItems, documents, qaPack, sqlChecks };
