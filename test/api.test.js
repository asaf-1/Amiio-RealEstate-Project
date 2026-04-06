const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { createAppServer } = require('../server');
const { createDataStore } = require('../data/db');

let server;
let baseUrl;
let tempDir;
let dbPath;

test.before(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-qa-lab-'));
  dbPath = path.join(tempDir, 'portfolio.db');
  server = createAppServer({ dbPath });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server?.listening) {
    await new Promise((resolve) => server.close(resolve));
  }
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('health endpoint is available and auto-init creates the sqlite file', async () => {
  const response = await fetch(`${baseUrl}/healthz`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.status, 'ok');
  assert.equal(fs.existsSync(dbPath), true);
});

test('overview exposes seeded portfolio metrics from sqlite', async () => {
  const response = await fetch(`${baseUrl}/api/overview`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.portfolio.assetCount, 5);
  assert.equal(payload.portfolio.expiringLeaseCount, 3);
  assert.equal(payload.assets.length, 5);
});

test('asset detail exposes lease and maintenance data', async () => {
  const response = await fetch(`${baseUrl}/api/assets/asset-102`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.name, 'Summit Point Plaza');
  assert.equal(payload.leases.length, 4);
  assert.ok(payload.maintenance.length >= 1);
});

test('audit endpoint surfaces known high-severity findings', async () => {
  const response = await fetch(`${baseUrl}/api/audit`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.ok(
    payload.findings.some((finding) =>
      finding.title.includes('Summit Point Plaza reported NOI does not reconcile')
    )
  );
  assert.ok(
    payload.findings.some((finding) =>
      finding.title.includes('Lease abstract extracted end date conflicts')
    )
  );
});

test('ai endpoint returns grounded answer for expiry question', async () => {
  const response = await fetch(`${baseUrl}/api/ai/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'Which assets have leases expiring in 90 days?' })
  });
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.confidence, 'High');
  assert.ok(payload.answer.includes('Three leases expire within 90 days'));
  assert.equal(payload.evidence.length, 3);
});

test('uploaded document metadata persists in sqlite and appears in app payloads', async () => {
  const analyzeResponse = await fetch(`${baseUrl}/api/documents/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: 'tenant-renewal-lease.pdf',
      sizeBytes: 48213
    })
  });
  const uploadedDocument = await analyzeResponse.json();

  const documentsResponse = await fetch(`${baseUrl}/api/documents`);
  const documents = await documentsResponse.json();
  const appResponse = await fetch(`${baseUrl}/api/app`);
  const appPayload = await appResponse.json();

  assert.equal(analyzeResponse.status, 200);
  assert.equal(uploadedDocument.type, 'Uploaded PDF');
  assert.ok(documents.some((document) => document.id === uploadedDocument.id));
  assert.ok(appPayload.documents.some((document) => document.id === uploadedDocument.id));
});

test('database seeding is idempotent across repeated store initialization', () => {
  const restartDbPath = path.join(tempDir, 'restart-check.db');

  createDataStore({ dbPath: restartDbPath }).close();
  createDataStore({ dbPath: restartDbPath }).close();

  const db = new DatabaseSync(restartDbPath);
  const assetCount = db.prepare('SELECT COUNT(*) AS count FROM assets').get().count;
  const tenantCount = db.prepare('SELECT COUNT(*) AS count FROM tenants').get().count;
  const leaseCount = db.prepare('SELECT COUNT(*) AS count FROM leases').get().count;
  const financialCount = db.prepare('SELECT COUNT(*) AS count FROM quarterly_financials').get().count;
  const maintenanceCount = db.prepare('SELECT COUNT(*) AS count FROM maintenance_items').get().count;
  const documentCount = db.prepare('SELECT COUNT(*) AS count FROM documents').get().count;
  db.close();

  assert.equal(assetCount, 5);
  assert.equal(tenantCount, 15);
  assert.equal(leaseCount, 22);
  assert.equal(financialCount, 10);
  assert.equal(maintenanceCount, 5);
  assert.equal(documentCount, 3);
});
