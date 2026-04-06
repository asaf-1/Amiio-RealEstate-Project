const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const {
  assets,
  tenants,
  leases,
  financials,
  maintenanceItems,
  documents
} = require('./seed');

const DEFAULT_DB_PATH = path.join(__dirname, 'portfolio.db');

function ensureDirectory(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
}

function createSchema(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      type TEXT NOT NULL,
      gla INTEGER NOT NULL,
      sponsor TEXT NOT NULL,
      manager TEXT NOT NULL,
      reported_occupancy REAL NOT NULL,
      covenant_threshold REAL NOT NULL,
      covenant_ratio REAL NOT NULL,
      notes TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sector TEXT NOT NULL,
      risk TEXT NOT NULL,
      tax_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      extraction_confidence REAL NOT NULL,
      extracted_fields_json TEXT NOT NULL,
      source_highlights_json TEXT NOT NULL,
      source_text TEXT NOT NULL,
      is_uploaded INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS leases (
      id TEXT PRIMARY KEY,
      asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      suite TEXT NOT NULL,
      rentable_sf INTEGER NOT NULL,
      annual_rent INTEGER NOT NULL,
      monthly_rent REAL NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      insurance_expiry TEXT,
      source_document_id TEXT REFERENCES documents(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS quarterly_financials (
      asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
      quarter TEXT NOT NULL,
      income INTEGER NOT NULL,
      expenses INTEGER NOT NULL,
      reported_noi INTEGER NOT NULL,
      occupancy_snapshot REAL NOT NULL,
      commentary TEXT NOT NULL,
      PRIMARY KEY (asset_id, quarter)
    );

    CREATE TABLE IF NOT EXISTS maintenance_items (
      id TEXT PRIMARY KEY,
      asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      owner TEXT NOT NULL,
      due_date TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_leases_asset_id ON leases(asset_id);
    CREATE INDEX IF NOT EXISTS idx_leases_tenant_id ON leases(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_leases_end_date ON leases(end_date);
    CREATE INDEX IF NOT EXISTS idx_financials_asset_quarter ON quarterly_financials(asset_id, quarter);
    CREATE INDEX IF NOT EXISTS idx_maintenance_asset_id ON maintenance_items(asset_id);
    CREATE INDEX IF NOT EXISTS idx_documents_asset_id ON documents(asset_id);
  `);
}

function seedDatabase(db) {
  const insertAsset = db.prepare(`
    INSERT OR IGNORE INTO assets (
      id, name, city, type, gla, sponsor, manager, reported_occupancy,
      covenant_threshold, covenant_ratio, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTenant = db.prepare(`
    INSERT OR IGNORE INTO tenants (
      id, name, sector, risk, tax_id
    ) VALUES (?, ?, ?, ?, ?)
  `);

  const insertDocument = db.prepare(`
    INSERT OR IGNORE INTO documents (
      id, asset_id, type, title, uploaded_at, extraction_confidence,
      extracted_fields_json, source_highlights_json, source_text, is_uploaded
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertLease = db.prepare(`
    INSERT OR IGNORE INTO leases (
      id, asset_id, tenant_id, suite, rentable_sf, annual_rent, monthly_rent,
      start_date, end_date, insurance_expiry, source_document_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertFinancial = db.prepare(`
    INSERT OR IGNORE INTO quarterly_financials (
      asset_id, quarter, income, expenses, reported_noi, occupancy_snapshot, commentary
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMaintenance = db.prepare(`
    INSERT OR IGNORE INTO maintenance_items (
      id, asset_id, title, status, priority, owner, due_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN TRANSACTION');
  try {
    assets.forEach((asset) => {
      insertAsset.run(
        asset.id,
        asset.name,
        asset.city,
        asset.type,
        asset.gla,
        asset.sponsor,
        asset.manager,
        asset.reportedOccupancy,
        asset.covenantThreshold,
        asset.covenantRatio,
        asset.notes
      );
    });

    tenants.forEach((tenant) => {
      insertTenant.run(
        tenant.id,
        tenant.name,
        tenant.sector,
        tenant.risk,
        tenant.taxId
      );
    });

    documents.forEach((document) => {
      insertDocument.run(
        document.id,
        document.assetId || null,
        document.type,
        document.title,
        document.uploadedAt,
        document.extractionConfidence,
        JSON.stringify(document.extractedFields),
        JSON.stringify(document.sourceHighlights),
        document.sourceText,
        0
      );
    });

    leases.forEach((lease) => {
      insertLease.run(
        lease.id,
        lease.assetId,
        lease.tenantId,
        lease.suite,
        lease.rentableSf,
        lease.annualRent,
        lease.monthlyRent,
        lease.startDate,
        lease.endDate,
        lease.insuranceExpiry,
        lease.sourceDocumentId || null
      );
    });

    financials.forEach((financial) => {
      insertFinancial.run(
        financial.assetId,
        financial.quarter,
        financial.income,
        financial.expenses,
        financial.reportedNoi,
        financial.occupancySnapshot,
        financial.commentary
      );
    });

    maintenanceItems.forEach((item) => {
      insertMaintenance.run(
        item.id,
        item.assetId,
        item.title,
        item.status,
        item.priority,
        item.owner,
        item.dueDate
      );
    });

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function parseJson(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

function mapAsset(row) {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    type: row.type,
    gla: row.gla,
    sponsor: row.sponsor,
    manager: row.manager,
    reportedOccupancy: row.reported_occupancy,
    covenantThreshold: row.covenant_threshold,
    covenantRatio: row.covenant_ratio,
    notes: row.notes
  };
}

function mapTenant(row) {
  return {
    id: row.id,
    name: row.name,
    sector: row.sector,
    risk: row.risk,
    taxId: row.tax_id
  };
}

function mapLease(row) {
  return {
    id: row.id,
    assetId: row.asset_id,
    tenantId: row.tenant_id,
    suite: row.suite,
    rentableSf: row.rentable_sf,
    annualRent: row.annual_rent,
    monthlyRent: row.monthly_rent,
    startDate: row.start_date,
    endDate: row.end_date,
    insuranceExpiry: row.insurance_expiry,
    sourceDocumentId: row.source_document_id
  };
}

function mapFinancial(row) {
  return {
    assetId: row.asset_id,
    quarter: row.quarter,
    income: row.income,
    expenses: row.expenses,
    reportedNoi: row.reported_noi,
    occupancySnapshot: row.occupancy_snapshot,
    commentary: row.commentary
  };
}

function mapMaintenanceItem(row) {
  return {
    id: row.id,
    assetId: row.asset_id,
    title: row.title,
    status: row.status,
    priority: row.priority,
    owner: row.owner,
    dueDate: row.due_date
  };
}

function mapDocument(row) {
  return {
    id: row.id,
    assetId: row.asset_id,
    type: row.type,
    title: row.title,
    uploadedAt: row.uploaded_at,
    extractionConfidence: row.extraction_confidence,
    extractedFields: parseJson(row.extracted_fields_json, {}),
    sourceHighlights: parseJson(row.source_highlights_json, []),
    sourceText: row.source_text,
    isUploaded: Boolean(row.is_uploaded)
  };
}

function createDataStore(options = {}) {
  const configuredPath = options.dbPath || process.env.DB_PATH || DEFAULT_DB_PATH;
  const dbPath = configuredPath === ':memory:' ? configuredPath : path.resolve(configuredPath);

  ensureDirectory(dbPath);

  const db = new DatabaseSync(dbPath);
  createSchema(db);
  seedDatabase(db);

  const statements = {
    selectAssets: db.prepare('SELECT * FROM assets ORDER BY id'),
    selectTenants: db.prepare('SELECT * FROM tenants ORDER BY id'),
    selectLeases: db.prepare('SELECT * FROM leases ORDER BY id'),
    selectFinancials: db.prepare('SELECT * FROM quarterly_financials ORDER BY asset_id, quarter'),
    selectMaintenance: db.prepare('SELECT * FROM maintenance_items ORDER BY id'),
    selectDocuments: db.prepare('SELECT * FROM documents ORDER BY uploaded_at DESC, id DESC'),
    selectDocumentById: db.prepare('SELECT * FROM documents WHERE id = ?'),
    insertDocument: db.prepare(`
      INSERT INTO documents (
        id, asset_id, type, title, uploaded_at, extraction_confidence,
        extracted_fields_json, source_highlights_json, source_text, is_uploaded
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
  };

  return {
    dbPath,
    close() {
      db.close();
    },
    getAssets() {
      return statements.selectAssets.all().map(mapAsset);
    },
    getTenants() {
      return statements.selectTenants.all().map(mapTenant);
    },
    getLeases() {
      return statements.selectLeases.all().map(mapLease);
    },
    getFinancials() {
      return statements.selectFinancials.all().map(mapFinancial);
    },
    getMaintenanceItems() {
      return statements.selectMaintenance.all().map(mapMaintenanceItem);
    },
    getDocuments() {
      return statements.selectDocuments.all().map(mapDocument);
    },
    getDocument(documentId) {
      const row = statements.selectDocumentById.get(documentId);
      return row ? mapDocument(row) : null;
    },
    saveDocument(document) {
      statements.insertDocument.run(
        document.id,
        document.assetId || null,
        document.type,
        document.title,
        document.uploadedAt,
        document.extractionConfidence,
        JSON.stringify(document.extractedFields),
        JSON.stringify(document.sourceHighlights),
        document.sourceText,
        document.isUploaded ? 1 : 0
      );

      return this.getDocument(document.id);
    },
    loadSnapshot() {
      return {
        assets: this.getAssets(),
        tenants: this.getTenants(),
        leases: this.getLeases(),
        financials: this.getFinancials(),
        maintenanceItems: this.getMaintenanceItems(),
        documents: this.getDocuments()
      };
    }
  };
}

module.exports = {
  DEFAULT_DB_PATH,
  createDataStore
};
