const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_DB_PATH, createDataStore } = require('./data/db');
const { createPortfolioLogic } = require('./data/logic');

const PUBLIC_DIR = path.join(__dirname, 'public');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(payload));
}

function sendFile(response, filePath) {
  const extension = path.extname(filePath);
  const stream = fs.createReadStream(filePath);

  response.writeHead(200, {
    'Content-Type': CONTENT_TYPES[extension] || 'application/octet-stream'
  });

  stream.on('error', () => {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  });

  stream.pipe(response);
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';

    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error('Payload too large'));
        request.destroy();
      }
    });

    request.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });

    request.on('error', reject);
  });
}

function routeApi(request, response, pathname, portfolioLogic) {
  if (request.method === 'GET' && pathname === '/healthz') {
    sendJson(response, 200, { status: 'ok' });
    return true;
  }

  if (request.method === 'GET' && pathname === '/api/app') {
    sendJson(response, 200, portfolioLogic.getAppPayload());
    return true;
  }

  if (request.method === 'GET' && pathname === '/api/overview') {
    sendJson(response, 200, portfolioLogic.buildOverview());
    return true;
  }

  if (request.method === 'GET' && pathname === '/api/assets') {
    sendJson(response, 200, portfolioLogic.getAppPayload().assets);
    return true;
  }

  if (request.method === 'GET' && pathname.startsWith('/api/assets/')) {
    const asset = portfolioLogic.getAssetDetail(pathname.replace('/api/assets/', ''));
    if (!asset) {
      sendJson(response, 404, { error: 'Asset not found' });
      return true;
    }

    sendJson(response, 200, asset);
    return true;
  }

  if (request.method === 'GET' && pathname === '/api/documents') {
    sendJson(response, 200, portfolioLogic.getDocuments());
    return true;
  }

  if (request.method === 'GET' && pathname === '/api/audit') {
    sendJson(response, 200, {
      findings: portfolioLogic.buildAuditFindings(),
      sqlChecks: portfolioLogic.sqlChecks
    });
    return true;
  }

  if (request.method === 'GET' && pathname === '/api/qa-pack') {
    sendJson(response, 200, portfolioLogic.qaPack);
    return true;
  }

  if (request.method === 'POST' && pathname === '/api/documents/analyze') {
    readJsonBody(request)
      .then((body) => {
        sendJson(
          response,
          200,
          portfolioLogic.analyzeUpload(body.filename || 'uploaded-document.pdf', body.sizeBytes || 0)
        );
      })
      .catch(() => sendJson(response, 400, { error: 'Invalid JSON body' }));
    return true;
  }

  if (request.method === 'POST' && pathname === '/api/ai/query') {
    readJsonBody(request)
      .then((body) => {
        sendJson(response, 200, portfolioLogic.answerAi(body.question || ''));
      })
      .catch(() => sendJson(response, 400, { error: 'Invalid JSON body' }));
    return true;
  }

  return false;
}

function createAppServer(options = {}) {
  const dataStore = createDataStore({
    dbPath: options.dbPath || process.env.DB_PATH || DEFAULT_DB_PATH
  });
  const portfolioLogic = createPortfolioLogic(dataStore);

  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const pathname = url.pathname;

    if (pathname === '/healthz' || pathname.startsWith('/api/')) {
      if (!routeApi(request, response, pathname, portfolioLogic)) {
        sendJson(response, 404, { error: 'Not found' });
      }
      return;
    }

    const relativePath = pathname === '/' ? 'index.html' : pathname.slice(1);
    const filePath = path.normalize(path.join(PUBLIC_DIR, relativePath));

    if (!filePath.startsWith(PUBLIC_DIR)) {
      response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Forbidden');
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      sendFile(response, path.join(PUBLIC_DIR, 'index.html'));
      return;
    }

    sendFile(response, filePath);
  });

  server.on('close', () => {
    dataStore.close();
  });

  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  const dbPath = process.env.DB_PATH || DEFAULT_DB_PATH;
  const server = createAppServer({ dbPath });

  server.listen(port, host, () => {
    console.log(`Portfolio QA Lab running at http://${host}:${port}`);
    console.log(`SQLite DB ready at ${path.resolve(dbPath)}`);
  });
}

module.exports = { createAppServer };
