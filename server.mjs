import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';

// 本機持久化伺服器：同時提供編譯後的前端頁面與 JSON 學習進度讀寫 API
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3456);
const HOST = '127.0.0.1';
const DIST_DIR = path.join(__dirname, 'dist');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'progress.json');
const SHOULD_OPEN = !process.argv.includes('--no-open');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readProgressFile() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return { exists: true, state: JSON.parse(raw) };
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return { exists: false, state: null };
    }
    throw err;
  }
}

async function writeProgressFile(state) {
  await ensureDataDir();
  const tempFile = `${DATA_FILE}.${Date.now()}.tmp`;
  const payload = JSON.stringify(state, null, 2);
  await fs.writeFile(tempFile, payload, 'utf-8');
  await fs.rename(tempFile, DATA_FILE);
}

function sendJson(res, statusCode, body) {
  const data = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(data);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const MAX_BYTES = 10 * 1024 * 1024; // 10MB 上限
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

async function serveStatic(req, res, pathname) {
  let cleanPath = pathname === '/' ? '/index.html' : pathname;
  try {
    cleanPath = decodeURIComponent(cleanPath);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  const resolvedPath = path.resolve(DIST_DIR, `.${cleanPath}`);
  if (!resolvedPath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let targetPath = resolvedPath;
  try {
    const stat = await fs.stat(targetPath);
    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
    }
  } catch {
    // SPA 路由回退至 index.html
    targetPath = path.join(DIST_DIR, 'index.html');
  }

  try {
    const content = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
    });
    res.end(content);
  } catch {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('尚未建置前端檔案，請先執行 npm run build');
  }
}

function openBrowser(url) {
  const platform = process.platform;
  const cmd =
    platform === 'darwin'
      ? `open "${url}"`
      : platform === 'win32'
        ? `start "" "${url}"`
        : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const { pathname } = url;

  // CORS 標頭支援本地開發跨埠呼叫
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      sendJson(res, 200, {
        status: 'ok',
        app: 'b2b-ai-pm-studio',
        dataFile: DATA_FILE,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (pathname === '/api/state' && req.method === 'GET') {
      const result = await readProgressFile();
      sendJson(res, 200, {
        ...result,
        dataFile: DATA_FILE,
      });
      return;
    }

    if (pathname === '/api/state' && req.method === 'PUT') {
      const raw = await readRequestBody(req);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        sendJson(res, 400, { error: '無效的資料格式' });
        return;
      }
      await writeProgressFile(parsed);
      sendJson(res, 200, {
        saved: true,
        savedAt: new Date().toISOString(),
        dataFile: DATA_FILE,
      });
      return;
    }

    if (pathname === '/api/open-data-dir' && req.method === 'POST') {
      await ensureDataDir();
      if (process.platform === 'darwin') {
        exec(`open "${DATA_DIR}"`, () => {});
      }
      sendJson(res, 200, { opened: true, path: DATA_DIR });
      return;
    }

    await serveStatic(req, res, pathname);
  } catch (err) {
    console.error('[B2B AI PM Studio Server Error]', err);
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : '伺服器內部錯誤',
    });
  }
});

server.listen(PORT, HOST, () => {
  const appUrl = `http://${HOST}:${PORT}`;
  console.log(`\n🚀 B2B AI PM Studio 已啟動`);
  console.log(`   網址：${appUrl}`);
  console.log(`   存檔：${DATA_FILE}\n`);
  if (SHOULD_OPEN) {
    openBrowser(appUrl);
  }
});
