const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat('en-US');

const state = { app: null, selectedAssetId: null, selectedDocumentId: null, uploadedDocument: null, uploadedPreviewUrl: null, aiResult: null };

const el = (id) => document.getElementById(id);
const formatCurrency = (value) => currency.format(value);
const formatNumber = (value) => integer.format(value);
const badge = (severity) => `<span class="severity ${severity.toLowerCase()}">${severity}</span>`;

async function fetchJson(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

function renderSummaryCards() {
  const overview = state.app.overview;
  const cards = [
    { label: 'Occupancy', value: `${overview.portfolio.occupancy}%`, note: `${formatNumber(overview.portfolio.assetCount)} assets tracked` },
    { label: 'Validated NOI', value: formatCurrency(overview.portfolio.validatedNoi), note: `Reported: ${formatCurrency(overview.portfolio.reportedNoi)}` },
    { label: 'Expiring Leases', value: formatNumber(overview.portfolio.expiringLeaseCount), note: 'Next 90 days' },
    { label: 'Compliance Alerts', value: formatNumber(overview.portfolio.complianceAlertCount), note: 'Covenants, expiries, and metadata gaps' }
  ];

  el('summary-cards').innerHTML = cards.map((card) => `
    <article class="metric-card">
      <p class="eyebrow">${card.label}</p>
      <strong>${card.value}</strong>
      <span>${card.note}</span>
    </article>
  `).join('');

  el('reporting-date').textContent = `Reporting date: ${overview.reportingDate}`;
}

function renderDashboardBars() {
  el('portfolio-bars').innerHTML = state.app.overview.assets.map((asset) => `
    <div class="bar-row">
      <header>
        <strong>${asset.name}</strong>
        <span>${asset.calculatedOccupancy}% occupied</span>
      </header>
      <div class="bar-track"><div class="bar-fill" style="width:${asset.calculatedOccupancy}%"></div></div>
      <div class="finding-meta">NOI ${formatCurrency(asset.validatedNoi)} · Delta ${formatCurrency(asset.noiDelta)}</div>
    </div>
  `).join('');
}

function renderAlertList() {
  el('alert-list').innerHTML = state.app.overview.alerts.map((alert) => `
    <article class="alert-card">
      <div class="card-header"><strong>${alert.title}</strong>${badge(alert.severity)}</div>
      <p class="meta">${alert.type}</p>
      <p>${alert.detail}</p>
    </article>
  `).join('');
}

function renderExpiryTable() {
  el('expiry-table').innerHTML = state.app.overview.expiringLeases.map((lease) => `
    <tr>
      <td>${lease.asset.name}</td>
      <td>${lease.tenant.name}</td>
      <td>${lease.suite}</td>
      <td>${lease.endDate}</td>
      <td>${lease.daysToExpiry}</td>
    </tr>
  `).join('');
}

function renderAssetList() {
  el('asset-list').innerHTML = state.app.assets.map((asset) => `
    <article class="asset-card ${asset.id === state.selectedAssetId ? 'active' : ''}" data-asset-id="${asset.id}">
      <p class="eyebrow">${asset.city}</p>
      <h4>${asset.name}</h4>
      <p>${asset.type}</p>
      <div class="finding-meta">${asset.calculatedOccupancy}% occupied · ${formatCurrency(asset.latestFinancial.calculatedNoi)} NOI</div>
    </article>
  `).join('');

  document.querySelectorAll('[data-asset-id]').forEach((card) => {
    card.addEventListener('click', () => {
      state.selectedAssetId = card.dataset.assetId;
      renderAssetList();
      renderAssetDetail();
    });
  });
}

function renderAssetDetail() {
  const asset = state.app.assets.find((item) => item.id === state.selectedAssetId);
  if (!asset) return;

  const leaseRows = asset.leases.map((lease) => `
    <tr>
      <td>${lease.tenant.name}</td>
      <td>${lease.suite}</td>
      <td>${formatNumber(lease.rentableSf)}</td>
      <td>${formatCurrency(lease.monthlyRent)}</td>
      <td>${lease.endDate}</td>
      <td>${lease.insuranceExpiry || 'Missing'}</td>
    </tr>
  `).join('');

  const maintenanceList = asset.maintenance.map((item) => `<li>${item.title} · ${item.status} · ${item.priority} · due ${item.dueDate}</li>`).join('');

  el('asset-detail').innerHTML = `
    <article class="card">
      <div class="asset-hero">
        <div>
          <p class="eyebrow">${asset.city} · ${asset.type}</p>
          <h4>${asset.name}</h4>
          <p>${asset.notes}</p>
        </div>
        <div>${asset.reportedOccupancy !== asset.calculatedOccupancy ? badge('Medium') : ''}</div>
      </div>
      <div class="kpi-grid">
        <div class="mini-card"><p class="eyebrow">Occupancy</p><strong>${asset.calculatedOccupancy}%</strong><span>Reported ${asset.reportedOccupancy}%</span></div>
        <div class="mini-card"><p class="eyebrow">NOI</p><strong>${formatCurrency(asset.latestFinancial.calculatedNoi)}</strong><span>Q1 2026</span></div>
        <div class="mini-card"><p class="eyebrow">Tenants</p><strong>${asset.tenantCount}</strong><span>${asset.activeLeaseCount} active leases</span></div>
        <div class="mini-card"><p class="eyebrow">DSCR</p><strong>${asset.covenantRatio}x</strong><span>Threshold ${asset.covenantThreshold}x</span></div>
      </div>
    </article>
    <article class="card">
      <div class="card-header"><div><p class="eyebrow">Rent roll</p><h4>Leases</h4></div></div>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tenant</th><th>Suite</th><th>Sq ft</th><th>Monthly rent</th><th>End date</th><th>Insurance</th></tr></thead>
          <tbody>${leaseRows}</tbody>
        </table>
      </div>
    </article>
    <div class="split-card">
      <article class="card">
        <div class="card-header"><div><p class="eyebrow">Financial KPIs</p><h4>Quarter comparison</h4></div></div>
        <div class="field-grid">
          <div class="field-chip"><span>Q1 Income</span><strong>${formatCurrency(asset.latestFinancial.income)}</strong></div>
          <div class="field-chip"><span>Q1 Expenses</span><strong>${formatCurrency(asset.latestFinancial.expenses)}</strong></div>
          <div class="field-chip"><span>Q4 NOI</span><strong>${formatCurrency(asset.priorFinancial.calculatedNoi)}</strong></div>
          <div class="field-chip"><span>Q1 NOI Delta</span><strong>${formatCurrency(asset.noiDelta)}</strong></div>
        </div>
      </article>
      <article class="card">
        <div class="card-header"><div><p class="eyebrow">Operations</p><h4>Maintenance items</h4></div></div>
        <ul class="list-tight">${maintenanceList}</ul>
      </article>
    </div>
  `;
}

function getCurrentDocument() {
  if (state.uploadedDocument && state.selectedDocumentId === state.uploadedDocument.id) return state.uploadedDocument;
  return state.app.documents.find((document) => document.id === state.selectedDocumentId);
}

function renderDocumentList() {
  const documents = state.uploadedDocument
    ? [
        state.uploadedDocument,
        ...state.app.documents.filter((document) => document.id !== state.uploadedDocument.id)
      ]
    : state.app.documents;

  el('document-list').innerHTML = documents.map((document) => `
    <article class="document-card ${document.id === state.selectedDocumentId ? 'active' : ''}" data-document-id="${document.id}">
      <p class="eyebrow">${document.type}</p>
      <h4>${document.title}</h4>
      <p>${document.asset ? document.asset.name : 'Uploaded locally'}</p>
      <div class="finding-meta">Confidence ${(document.extractionConfidence * 100).toFixed(0)}%</div>
    </article>
  `).join('');

  document.querySelectorAll('[data-document-id]').forEach((card) => {
    card.addEventListener('click', () => {
      state.selectedDocumentId = card.dataset.documentId;
      renderDocumentList();
      renderDocumentView();
    });
  });
}

function renderFieldChips(fields) {
  return Object.entries(fields).map(([key, value]) => `
    <div class="field-chip">
      <span>${key}</span>
      <strong>${typeof value === 'number' ? formatNumber(value) : value}</strong>
    </div>
  `).join('');
}

function renderDocumentView() {
  const document = getCurrentDocument();
  if (!document) return;

  const previewBlock = state.uploadedPreviewUrl && document.id === state.uploadedDocument?.id
    ? `<div class="doc-upload-note"><p class="eyebrow">Local preview</p><iframe class="preview-frame" src="${state.uploadedPreviewUrl}"></iframe></div>`
    : `<div class="source-box"><p class="eyebrow">Source excerpt</p><pre>${document.sourceText}</pre></div>`;

  el('document-view').innerHTML = `
    <article class="card">
      <div class="card-header">
        <div><p class="eyebrow">${document.type}</p><h4>${document.title}</h4></div>
        <div class="finding-meta">Uploaded ${document.uploadedAt} · Confidence ${(document.extractionConfidence * 100).toFixed(0)}%</div>
      </div>
      <div class="split-card">
        <div class="field-box">
          <p class="eyebrow">Extracted fields</p>
          <div class="field-grid">${renderFieldChips(document.extractedFields)}</div>
          <p class="eyebrow" style="margin-top:18px;">Validation hints</p>
          <ul class="list-tight">${document.sourceHighlights.map((item) => `<li>${item}</li>`).join('')}</ul>
        </div>
        ${previewBlock}
      </div>
    </article>
  `;
}

function renderAudit() {
  el('audit-findings').innerHTML = state.app.audit.findings.map((finding) => `
    <article class="finding-card">
      <div class="card-header"><strong>${finding.title}</strong>${badge(finding.severity)}</div>
      <p class="meta">${finding.category}</p>
      <p>${finding.detail}</p>
      <p class="finding-meta">Expected: ${finding.expected}</p>
      <p class="finding-meta">Mapped SQL check: ${finding.sqlCheck}</p>
    </article>
  `).join('');

  el('sql-checks').innerHTML = state.app.audit.sqlChecks.map((check) => `
    <article class="finding-card">
      <strong>${check.label}</strong>
      <div class="sql-box"><pre>${check.sql}</pre></div>
    </article>
  `).join('');
}

function renderQaPack() {
  const cards = [
    { label: 'Critical flows', items: state.app.qaPack.criticalFlows },
    { label: 'Risk areas', items: state.app.qaPack.riskyAreas },
    { label: 'Manual vs automated', items: state.app.qaPack.automationSplit }
  ];

  el('qa-pack-grid').innerHTML = cards.map((card) => `
    <article class="card">
      <p class="eyebrow">${card.label}</p>
      <ul class="list-tight">${card.items.map((item) => `<li>${item}</li>`).join('')}</ul>
    </article>
  `).join('');

  el('bug-report-list').innerHTML = state.app.qaPack.bugReports.map((report) => `
    <article class="bug-card">
      <div class="card-header"><strong>${report.title}</strong>${badge(report.severity)}</div>
      <p class="finding-meta">${report.environment}</p>
      <p><strong>Expected:</strong> ${report.expected}</p>
      <p><strong>Actual:</strong> ${report.actual}</p>
      <ol class="list-tight">${report.steps.map((step) => `<li>${step}</li>`).join('')}</ol>
    </article>
  `).join('');
}

function renderAiResult() {
  if (!state.aiResult) {
    el('ai-result').innerHTML = `
      <div class="result-card">
        <p class="eyebrow">Suggested prompts</p>
        <p>Which assets have leases expiring in 90 days?</p>
        <p>Why did NOI drop this quarter?</p>
        <p>What are the top data quality issues?</p>
      </div>
    `;
    return;
  }

  el('ai-result').innerHTML = `
    <div class="result-card">
      <p class="eyebrow">Confidence ${state.aiResult.confidence}</p>
      <p>${state.aiResult.answer}</p>
    </div>
    <div class="result-evidence">
      ${state.aiResult.evidence.map((item) => `<article><strong>${item.label}</strong><p>${item.detail}</p></article>`).join('')}
    </div>
  `;
}

async function runAiPrompt(question) {
  el('ai-input').value = question;
  state.aiResult = await fetchJson('/api/ai/query', { method: 'POST', body: JSON.stringify({ question }) });
  renderAiResult();
  window.location.hash = 'ai';
}

function bindEvents() {
  document.querySelectorAll('.chip-button').forEach((button) => {
    button.addEventListener('click', () => runAiPrompt(button.dataset.prompt));
  });

  el('ai-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const question = el('ai-input').value.trim();
    if (question) await runAiPrompt(question);
  });

  el('document-upload').addEventListener('change', async (event) => {
    const [file] = event.target.files;
    if (!file) return;
    if (state.uploadedPreviewUrl) URL.revokeObjectURL(state.uploadedPreviewUrl);

    state.uploadedPreviewUrl = URL.createObjectURL(file);
    state.uploadedDocument = await fetchJson('/api/documents/analyze', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, sizeBytes: file.size })
    });
    state.app.documents = [
      state.uploadedDocument,
      ...state.app.documents.filter((document) => document.id !== state.uploadedDocument.id)
    ];
    state.selectedDocumentId = state.uploadedDocument.id;
    renderDocumentList();
    renderDocumentView();
    window.location.hash = 'documents';
  });
}

function renderAll() {
  renderSummaryCards();
  renderDashboardBars();
  renderAlertList();
  renderExpiryTable();
  renderAssetList();
  renderAssetDetail();
  renderDocumentList();
  renderDocumentView();
  renderAudit();
  renderQaPack();
  renderAiResult();
}

async function init() {
  state.app = await fetchJson('/api/app');
  state.selectedAssetId = state.app.assets[0].id;
  state.selectedDocumentId = state.app.documents[0].id;
  renderAll();
  bindEvents();
}

init().catch((error) => {
  const openedDirectly = window.location.protocol === 'file:';
  document.body.innerHTML = `
    <div class="background-grid"></div>
    <main class="fallback-shell">
      <article class="card">
        <p class="eyebrow">${openedDirectly ? 'Run the local server' : 'App failed to load'}</p>
        <h1>${openedDirectly ? 'Open Portfolio QA Lab through Node' : 'Portfolio QA Lab failed to load'}</h1>
        <p>
          ${
            openedDirectly
              ? 'You opened index.html directly from disk. Start the app with `node server.js` and open http://localhost:3000 so the API and dashboard data are available.'
              : error.message
          }
        </p>
      </article>
    </main>
  `;
});
