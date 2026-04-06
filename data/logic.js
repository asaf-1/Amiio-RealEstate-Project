const { REPORTING_DATE, qaPack, sqlChecks } = require('./seed');

function parseDate(dateString) {
  return new Date(`${dateString}T00:00:00Z`);
}

function round(value, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function createPortfolioLogic(store) {
  function loadData() {
    return store.loadSnapshot();
  }

  function getAsset(assetId, data) {
    return data.assets.find((asset) => asset.id === assetId);
  }

  function getTenant(tenantId, data) {
    return data.tenants.find((tenant) => tenant.id === tenantId);
  }

  function isLeaseActive(lease, onDate = REPORTING_DATE) {
    const current = parseDate(onDate);
    return parseDate(lease.startDate) <= current && parseDate(lease.endDate) >= current;
  }

  function attachAsset(document, data) {
    return {
      ...document,
      asset: document.assetId ? getAsset(document.assetId, data) : null
    };
  }

  function getAssetLeases(assetId, data) {
    return data.leases
      .filter((lease) => lease.assetId === assetId)
      .map((lease) => ({
        ...lease,
        tenant: getTenant(lease.tenantId, data)
      }));
  }

  function calculateOccupancy(assetId, data) {
    const asset = getAsset(assetId, data);
    const occupiedSf = getAssetLeases(assetId, data)
      .filter((lease) => isLeaseActive(lease))
      .reduce((sum, lease) => sum + lease.rentableSf, 0);

    return {
      occupiedSf,
      occupancy: round((occupiedSf / asset.gla) * 100, 1)
    };
  }

  function calculateAssetNoi(assetId, quarter, data) {
    const quarterFinancial = data.financials.find(
      (item) => item.assetId === assetId && item.quarter === quarter
    );

    if (!quarterFinancial) {
      return null;
    }

    return {
      ...quarterFinancial,
      calculatedNoi: quarterFinancial.income - quarterFinancial.expenses
    };
  }

  function getLatestQuarter() {
    return '2026-Q1';
  }

  function getPreviousQuarter() {
    return '2025-Q4';
  }

  function getExpiringLeases(windowDays = 90, data = loadData()) {
    const start = parseDate(REPORTING_DATE);
    const cutoff = new Date(start);
    cutoff.setUTCDate(cutoff.getUTCDate() + windowDays);

    return data.leases
      .filter((lease) => {
        const end = parseDate(lease.endDate);
        return end >= start && end <= cutoff;
      })
      .map((lease) => ({
        ...lease,
        tenant: getTenant(lease.tenantId, data),
        asset: getAsset(lease.assetId, data),
        daysToExpiry: Math.ceil((parseDate(lease.endDate) - start) / 86400000)
      }))
      .sort((left, right) => parseDate(left.endDate) - parseDate(right.endDate));
  }

  function getComplianceAlerts(data = loadData()) {
    const alerts = [];

    data.assets.forEach((asset) => {
      if (asset.covenantRatio < asset.covenantThreshold) {
        alerts.push({
          id: `alert-${asset.id}-covenant`,
          assetId: asset.id,
          severity: 'High',
          type: 'Covenant',
          title: `${asset.name} DSCR below threshold`,
          detail: `Current DSCR ${asset.covenantRatio}x is below the ${asset.covenantThreshold}x requirement.`
        });
      }
    });

    getExpiringLeases(90, data).forEach((lease) => {
      alerts.push({
        id: `alert-${lease.id}-expiry`,
        assetId: lease.assetId,
        severity: lease.daysToExpiry <= 45 ? 'High' : 'Medium',
        type: 'Lease Expiry',
        title: `${lease.tenant.name} expires in ${lease.daysToExpiry} days`,
        detail: `${lease.asset.name} ${lease.suite} ends on ${lease.endDate}.`
      });
    });

    data.leases
      .filter((lease) => isLeaseActive(lease) && !lease.insuranceExpiry)
      .forEach((lease) => {
        const tenant = getTenant(lease.tenantId, data);
        const asset = getAsset(lease.assetId, data);
        alerts.push({
          id: `alert-${lease.id}-insurance`,
          assetId: lease.assetId,
          severity: 'Medium',
          type: 'Compliance',
          title: `${tenant.name} missing insurance metadata`,
          detail: `${asset.name} ${lease.suite} has no insurance expiry on file.`
        });
      });

    alerts.push({
      id: 'alert-asset-105-elevator',
      assetId: 'asset-105',
      severity: 'Medium',
      type: 'Inspection',
      title: 'Midtown Exchange elevator inspection due in 6 days',
      detail: 'Vendor certificate has not been re-uploaded after the March service visit.'
    });

    return alerts;
  }

  function buildAssetSummary(asset, data) {
    const occupancy = calculateOccupancy(asset.id, data);
    const latestFinancial = calculateAssetNoi(asset.id, getLatestQuarter(), data);
    const priorFinancial = calculateAssetNoi(asset.id, getPreviousQuarter(), data);
    const assetLeases = getAssetLeases(asset.id, data);

    return {
      ...asset,
      occupiedSf: occupancy.occupiedSf,
      calculatedOccupancy: occupancy.occupancy,
      activeLeaseCount: assetLeases.filter((lease) => isLeaseActive(lease)).length,
      tenantCount: new Set(assetLeases.map((lease) => lease.tenantId)).size,
      leases: assetLeases,
      maintenance: data.maintenanceItems.filter((item) => item.assetId === asset.id),
      latestFinancial,
      priorFinancial,
      noiDelta: latestFinancial.calculatedNoi - priorFinancial.calculatedNoi
    };
  }

  function getDocuments() {
    const data = loadData();
    return data.documents.map((document) => attachAsset(document, data));
  }

  function buildOverview(data = loadData()) {
    const assetSummaries = data.assets.map((asset) => buildAssetSummary(asset, data));
    const totalGla = data.assets.reduce((sum, asset) => sum + asset.gla, 0);
    const totalOccupied = assetSummaries.reduce((sum, asset) => sum + asset.occupiedSf, 0);
    const validatedNoi = assetSummaries.reduce(
      (sum, asset) => sum + asset.latestFinancial.calculatedNoi,
      0
    );
    const reportedNoi = assetSummaries.reduce(
      (sum, asset) => sum + asset.latestFinancial.reportedNoi,
      0
    );
    const previousNoi = assetSummaries.reduce(
      (sum, asset) => sum + asset.priorFinancial.calculatedNoi,
      0
    );

    return {
      reportingDate: REPORTING_DATE,
      portfolio: {
        assetCount: data.assets.length,
        tenantCount: data.tenants.length,
        activeLeaseCount: data.leases.filter((lease) => isLeaseActive(lease)).length,
        occupancy: round((totalOccupied / totalGla) * 100, 1),
        reportedNoi,
        validatedNoi,
        noiDelta: validatedNoi - previousNoi,
        expiringLeaseCount: getExpiringLeases(90, data).length,
        complianceAlertCount: getComplianceAlerts(data).length
      },
      quarters: {
        latest: getLatestQuarter(),
        previous: getPreviousQuarter()
      },
      assets: assetSummaries.map((asset) => ({
        id: asset.id,
        name: asset.name,
        city: asset.city,
        type: asset.type,
        reportedOccupancy: asset.reportedOccupancy,
        calculatedOccupancy: asset.calculatedOccupancy,
        latestNoi: asset.latestFinancial.reportedNoi,
        validatedNoi: asset.latestFinancial.calculatedNoi,
        noiDelta: asset.noiDelta,
        covenantRatio: asset.covenantRatio,
        covenantThreshold: asset.covenantThreshold
      })),
      expiringLeases: getExpiringLeases(90, data),
      alerts: getComplianceAlerts(data).slice(0, 6)
    };
  }

  function buildAuditFindings(data = loadData()) {
    const findings = [];
    const summitPoint = calculateAssetNoi('asset-102', getLatestQuarter(), data);

    if (summitPoint.reportedNoi !== summitPoint.calculatedNoi) {
      findings.push({
        id: 'finding-noi-summit-point',
        severity: 'High',
        category: 'Broken total',
        assetId: 'asset-102',
        title: 'Summit Point Plaza reported NOI does not reconcile to source totals',
        detail: `Reported NOI is ${summitPoint.reportedNoi.toLocaleString()} but income minus expenses equals ${summitPoint.calculatedNoi.toLocaleString()}.`,
        expected: 'Reported NOI should match source financial calculations.',
        sqlCheck: 'sql-002'
      });
    }

    const crescentTech = buildAssetSummary(getAsset('asset-104', data), data);
    if (crescentTech.reportedOccupancy !== crescentTech.calculatedOccupancy) {
      findings.push({
        id: 'finding-occupancy-crescent-tech',
        severity: 'Medium',
        category: 'Dashboard drift',
        assetId: 'asset-104',
        title: 'Crescent Tech Park occupancy cache is stale',
        detail: `Dashboard cache shows ${crescentTech.reportedOccupancy}% occupancy while active leases imply ${crescentTech.calculatedOccupancy}%.`,
        expected: 'Dashboard occupancy should refresh from the live lease set.',
        sqlCheck: 'sql-001'
      });
    }

    data.leases
      .filter((lease) => isLeaseActive(lease) && !lease.insuranceExpiry)
      .forEach((lease) => {
        const asset = getAsset(lease.assetId, data);
        const tenant = getTenant(lease.tenantId, data);
        findings.push({
          id: `finding-missing-insurance-${lease.id}`,
          severity: 'Medium',
          category: 'Missing field',
          assetId: lease.assetId,
          title: `${tenant.name} lease is missing insurance expiry`,
          detail: `${asset.name} ${lease.suite} has no insurance metadata despite being active.`,
          expected: 'All active leases should carry current insurance expiry values.',
          sqlCheck: 'sql-003'
        });
      });

    if (data.tenants.filter((tenant) => tenant.taxId === '98-4401121').length > 1) {
      findings.push({
        id: 'finding-duplicate-tenant-north-peak',
        severity: 'Medium',
        category: 'Duplicate entity',
        assetId: 'asset-103',
        title: 'Potential duplicate tenant records for North Peak Logistics',
        detail: 'North Peak Logistics and NorthPeak Logistics share the same tax ID but appear as separate tenants.',
        expected: 'Tenant master data should normalize names before creating new records.',
        sqlCheck: 'sql-004'
      });
    }

    const hznLease = data.documents.find((document) => document.id === 'doc-lease-001');
    if (hznLease.extractedFields.leaseEnd !== '2026-06-30') {
      findings.push({
        id: 'finding-document-date-hzn',
        severity: 'High',
        category: 'Document extraction',
        assetId: 'asset-101',
        title: 'Lease abstract extracted end date conflicts with source text',
        detail: `Extracted date is ${hznLease.extractedFields.leaseEnd} while the source excerpt states 2026-06-30.`,
        expected: 'OCR extraction should match the signed document or be flagged for review.',
        sqlCheck: 'sql-003'
      });
    }

    return findings;
  }

  function analyzeUpload(filename, sizeBytes = 0) {
    const lowerName = filename.toLowerCase();
    const base = {
      id: `upload-${Date.now()}`,
      assetId: null,
      type: 'Uploaded PDF',
      title: filename,
      uploadedAt: REPORTING_DATE,
      extractionConfidence: 0.83,
      sourceHighlights: [
        'This is a simulated extraction for interview-demo purposes.',
        'Filename-based classification is being used because no OCR engine is wired in.',
        'The UI still exercises the validation and evidence review workflow.'
      ],
      sourceText:
        `Uploaded file: ${filename}\n` +
        `Size: ${sizeBytes.toLocaleString()} bytes\n` +
        'Preview is rendered locally in the browser while the API returns a mocked extraction.',
      isUploaded: true
    };

    if (lowerName.includes('lease')) {
      base.extractedFields = {
        docType: 'Lease',
        tenant: 'Review required',
        leaseStart: '2026-01-01',
        leaseEnd: '2027-12-31',
        annualRent: 0
      };
    } else if (lowerName.includes('invoice')) {
      base.extractedFields = {
        docType: 'Invoice',
        vendor: 'Review required',
        invoiceDate: REPORTING_DATE,
        invoiceAmount: 0,
        category: 'Unclassified'
      };
    } else {
      base.extractedFields = {
        docType: 'Compliance report',
        status: 'Needs review',
        owner: 'Operations',
        nextAction: 'Verify source fields before posting'
      };
    }

    const savedDocument = store.saveDocument(base);
    return attachAsset(savedDocument, loadData());
  }

  function answerAi(question) {
    const data = loadData();
    const normalized = question.trim().toLowerCase();

    if (!normalized) {
      return {
        question,
        answer: 'Ask about lease expiries, NOI movement, compliance alerts, or data quality.',
        confidence: 'Low',
        evidence: []
      };
    }

    if (normalized.includes('expir') && normalized.includes('90')) {
      const expiring = getExpiringLeases(90, data);
      return {
        question,
        answer:
          `Three leases expire within 90 days of ${REPORTING_DATE}: ` +
          expiring
            .map((lease) => `${lease.tenant.name} at ${lease.asset.name} (${lease.endDate})`)
            .join('; ') +
          '. I would prioritize Beacon Physical Therapy first because it expires soonest and the insurance metadata is also missing.',
        confidence: 'High',
        evidence: expiring.map((lease) => ({
          label: `${lease.asset.name} / ${lease.tenant.name}`,
          detail: `${lease.suite} expires in ${lease.daysToExpiry} days on ${lease.endDate}.`
        }))
      };
    }

    if (normalized.includes('noi') && normalized.includes('drop')) {
      const overview = buildOverview(data);
      const drivers = data.assets
        .map((asset) => buildAssetSummary(asset, data))
        .sort((left, right) => left.noiDelta - right.noiDelta)
        .slice(0, 3);

      return {
        question,
        answer:
          `Validated portfolio NOI fell by ${Math.abs(overview.portfolio.noiDelta).toLocaleString()} quarter over quarter. ` +
          `The largest drivers were ${drivers[0].name} (${drivers[0].noiDelta.toLocaleString()} from vacancy backfill lag), ` +
          `${drivers[1].name} (${drivers[1].noiDelta.toLocaleString()} after the HVAC repair invoice), ` +
          `and ${drivers[2].name} (${drivers[2].noiDelta.toLocaleString()} after concessions and higher operating costs). ` +
          'Summit Point Plaza also has a reported-versus-calculated NOI mismatch that should be resolved before using the dashboard externally.',
        confidence: 'High',
        evidence: [
          {
            label: 'Portfolio movement',
            detail: `Validated NOI moved from ${(overview.portfolio.validatedNoi - overview.portfolio.noiDelta).toLocaleString()} to ${overview.portfolio.validatedNoi.toLocaleString()}.`
          },
          {
            label: 'Harbor Center invoice evidence',
            detail: 'HVAC invoice doc shows a $98,450 emergency repair in February 2026.'
          },
          {
            label: 'Summit Point Plaza quality warning',
            detail: 'Reported NOI is 412,000 while validated NOI is 399,500.'
          }
        ]
      };
    }

    if (normalized.includes('compliance') || normalized.includes('covenant')) {
      return {
        question,
        answer:
          'Current high-severity compliance pressure is concentrated in Summit Point Plaza covenant coverage and near-term lease rollover. Harbor Center and Rivergate Logistics also have short-dated lease expiries that need follow-up.',
        confidence: 'Medium',
        evidence: getComplianceAlerts(data)
          .filter((alert) => alert.severity === 'High')
          .slice(0, 4)
          .map((alert) => ({
            label: alert.title,
            detail: alert.detail
          }))
      };
    }

    if (normalized.includes('duplicate') || normalized.includes('data quality')) {
      return {
        question,
        answer:
          'The highest-impact data quality issues are the Summit Point Plaza NOI mismatch, the HZN lease extraction date conflict, the Crescent Tech Park occupancy drift, and a duplicate tenant record for North Peak Logistics.',
        confidence: 'High',
        evidence: buildAuditFindings(data)
          .slice(0, 4)
          .map((finding) => ({
            label: finding.title,
            detail: finding.detail
          }))
      };
    }

    return {
      question,
      answer:
        'Supported prompts in this demo are: lease expiries in 90 days, why NOI dropped this quarter, current compliance alerts, and data quality issues.',
      confidence: 'Low',
      evidence: [
        { label: 'Suggested prompt', detail: 'Try: "Which assets have leases expiring in 90 days?"' },
        { label: 'Suggested prompt', detail: 'Try: "Why did NOI drop this quarter?"' }
      ]
    };
  }

  function getAssetDetail(assetId) {
    const data = loadData();
    const asset = getAsset(assetId, data);
    if (!asset) {
      return null;
    }

    const summary = buildAssetSummary(asset, data);
    const documentIds = new Set(summary.leases.map((lease) => lease.sourceDocumentId).filter(Boolean));

    return {
      ...summary,
      documents: data.documents
        .filter((document) => document.assetId === assetId || documentIds.has(document.id))
        .map((document) => attachAsset(document, data))
    };
  }

  function getAppPayload() {
    const data = loadData();
    return {
      overview: buildOverview(data),
      assets: data.assets.map((asset) => buildAssetSummary(asset, data)),
      documents: data.documents.map((document) => attachAsset(document, data)),
      audit: {
        findings: buildAuditFindings(data),
        sqlChecks
      },
      qaPack
    };
  }

  return {
    REPORTING_DATE,
    qaPack,
    sqlChecks,
    getDocuments,
    getAssetDetail,
    getExpiringLeases,
    getComplianceAlerts,
    buildOverview,
    buildAuditFindings,
    analyzeUpload,
    answerAi,
    getAppPayload
  };
}

module.exports = {
  REPORTING_DATE,
  qaPack,
  sqlChecks,
  createPortfolioLogic
};
