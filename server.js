/**
 * 校易站 API Server
 * 零第三方依赖，使用 Node.js 内置 http 模块。
 * 提供 REST API 并托管 app/dist 前端构建产物。
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'db.json');
const DIST_DIR = path.join(__dirname, '..', 'app', 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8'
};

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    console.error('[db] read failed:', err.message);
    return { users: [], items: [], tasks: [], services: [], orders: [] };
  }
}

let writeQueue = Promise.resolve();
function writeDB(db) {
  writeQueue = writeQueue.then(() => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
  }).catch((err) => console.error('[db] write failed:', err.message));
  return writeQueue;
}

const uid = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function sendJSON(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function fail(res, status, message) {
  sendJSON(res, status, { ok: false, error: message });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('请求体过大'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(res, pathname) {
  let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(DIST_DIR)) return fail(res, 403, '禁止访问');
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('前端尚未构建，请先运行 cd app && npm run build');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
  });
  fs.createReadStream(filePath).pipe(res);
}

/* ------------------------------- REST API ------------------------------- */
async function handleAPI(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', resource, id?]
  const resource = parts[1];
  const id = parts[2];
  const method = req.method;
  const q = url.searchParams;
  const db = readDB();

  // 健康检查
  if (resource === 'health' && method === 'GET') {
    return sendJSON(res, 200, { ok: true, service: '校易站 API', version: '1.0.0', time: new Date().toISOString() });
  }

  // 一次性拉取全部数据，便于首屏渲染
  if (resource === 'bootstrap' && method === 'GET') {
    return sendJSON(res, 200, {
      ok: true,
      items: db.items,
      tasks: db.tasks,
      services: db.services,
      users: db.users,
      stats: {
        items: db.items.length,
        tasks: db.tasks.length,
        services: db.services.length,
        users: db.users.length + 1286,
        completed: db.orders.filter((o) => o.status === '已完成').length + 342
      }
    });
  }

  if (resource === 'items') {
    if (method === 'GET' && !id) {
      let list = [...db.items];
      const keyword = (q.get('q') || '').trim();
      const category = q.get('category');
      const status = q.get('status');
      if (keyword) {
        list = list.filter((x) => (x.title + x.description + x.sellerName).toLowerCase().includes(keyword.toLowerCase()));
      }
      if (category && category !== '全部') list = list.filter((x) => x.category === category);
      if (status) list = list.filter((x) => x.status === status);
      return sendJSON(res, 200, { ok: true, data: list });
    }
    if (method === 'GET' && id) {
      const item = db.items.find((x) => x.id === id);
      if (!item) return fail(res, 404, '商品不存在');
      item.views = (item.views || 0) + 1;
      writeDB(db);
      return sendJSON(res, 200, { ok: true, data: item });
    }
    if (method === 'POST') {
      const body = await readBody(req);
      if (!body.title || !body.price) return fail(res, 400, '请填写商品标题和价格');
      const item = {
        id: uid('i'),
        title: String(body.title).slice(0, 80),
        category: body.category || '其他',
        price: Number(body.price) || 0,
        originalPrice: Number(body.originalPrice) || 0,
        condition: body.condition || '九成新',
        description: String(body.description || '').slice(0, 500),
        campus: body.campus || '望江校区',
        location: body.location || '校内自提',
        sellerName: body.sellerName || '匿名同学',
        emoji: body.emoji || '📦',
        color: body.color || '#e0e7ff',
        status: '在售',
        views: 0,
        createdAt: new Date().toISOString()
      };
      db.items.unshift(item);
      writeDB(db);
      return sendJSON(res, 201, { ok: true, data: item });
    }
    if (method === 'PATCH' && id) {
      const body = await readBody(req);
      const item = db.items.find((x) => x.id === id);
      if (!item) return fail(res, 404, '商品不存在');
      if (body.status) item.status = body.status;
      writeDB(db);
      return sendJSON(res, 200, { ok: true, data: item });
    }
    if (method === 'DELETE' && id) {
      const index = db.items.findIndex((x) => x.id === id);
      if (index === -1) return fail(res, 404, '商品不存在');
      db.items.splice(index, 1);
      writeDB(db);
      return sendJSON(res, 200, { ok: true, message: '已删除' });
    }
    return fail(res, 405, '不支持的请求方法');
  }

  if (resource === 'tasks') {
    if (method === 'GET' && !id) {
      let list = [...db.tasks];
      const keyword = (q.get('q') || '').trim();
      const type = q.get('type');
      const status = q.get('status');
      if (keyword) list = list.filter((x) => (x.title + x.description + x.location).toLowerCase().includes(keyword.toLowerCase()));
      if (type && type !== '全部') list = list.filter((x) => x.type === type);
      if (status) list = list.filter((x) => x.status === status);
      return sendJSON(res, 200, { ok: true, data: list });
    }
    if (method === 'POST') {
      const body = await readBody(req);
      if (!body.title || !body.reward) return fail(res, 400, '请填写任务标题和酬劳');
      const task = {
        id: uid('t'),
        type: body.type || '其他',
        title: String(body.title).slice(0, 80),
        description: String(body.description || '').slice(0, 500),
        location: body.location || '校内',
        deadline: body.deadline || '今天内',
        reward: Number(body.reward) || 0,
        publisherName: body.publisherName || '匿名同学',
        status: '待接单',
        acceptorName: '',
        createdAt: new Date().toISOString()
      };
      db.tasks.unshift(task);
      writeDB(db);
      return sendJSON(res, 201, { ok: true, data: task });
    }
    if (method === 'PATCH' && id) {
      const body = await readBody(req);
      const task = db.tasks.find((x) => x.id === id);
      if (!task) return fail(res, 404, '任务不存在');
      if (body.status === '接单') {
        if (task.status !== '待接单') return fail(res, 409, '该任务已被接单');
        task.status = '进行中';
        task.acceptorName = body.acceptorName || '我';
        db.orders.unshift({ id: uid('o'), taskId: task.id, title: task.title, reward: task.reward, acceptor: task.acceptorName, status: '进行中', createdAt: new Date().toISOString() });
      } else if (body.status) {
        task.status = body.status;
        const order = db.orders.find((o) => o.taskId === task.id);
        if (order) order.status = body.status;
      }
      writeDB(db);
      return sendJSON(res, 200, { ok: true, data: task });
    }
    if (method === 'DELETE' && id) {
      const index = db.tasks.findIndex((x) => x.id === id);
      if (index === -1) return fail(res, 404, '任务不存在');
      db.tasks.splice(index, 1);
      writeDB(db);
      return sendJSON(res, 200, { ok: true, message: '已删除' });
    }
    return fail(res, 405, '不支持的请求方法');
  }

  if (resource === 'services') {
    if (method === 'GET') {
      let list = [...db.services];
      const keyword = (q.get('q') || '').trim();
      const category = q.get('category');
      if (keyword) list = list.filter((x) => (x.title + x.description + x.provider).toLowerCase().includes(keyword.toLowerCase()));
      if (category && category !== '全部') list = list.filter((x) => x.category === category);
      return sendJSON(res, 200, { ok: true, data: list });
    }
    if (method === 'POST') {
      const body = await readBody(req);
      if (!body.title) return fail(res, 400, '请填写服务名称');
      const service = {
        id: uid('s'),
        title: String(body.title).slice(0, 80),
        category: body.category || '其他服务',
        description: String(body.description || '').slice(0, 500),
        price: Number(body.price) || 0,
        unit: body.unit || '起/次',
        provider: body.provider || '匿名同学',
        rating: 5.0,
        orders: 0,
        campus: body.campus || '望江校区',
        emoji: body.emoji || '🛎️',
        color: body.color || '#e0e7ff'
      };
      db.services.unshift(service);
      writeDB(db);
      return sendJSON(res, 201, { ok: true, data: service });
    }
    return fail(res, 405, '不支持的请求方法');
  }

  if (resource === 'auth') {
    const body = await readBody(req);
    if (url.pathname.endsWith('/login')) {
      const user = db.users.find((u) => u.studentId === String(body.studentId || '').trim());
      if (!user) return fail(res, 404, '未找到该学号，请先注册');
      return sendJSON(res, 200, { ok: true, data: user });
    }
    if (url.pathname.endsWith('/register')) {
      if (!body.name || !body.studentId) return fail(res, 400, '请填写姓名和学号');
      if (db.users.some((u) => u.studentId === String(body.studentId))) return fail(res, 409, '该学号已注册');
      const user = {
        id: uid('u'),
        name: String(body.name).slice(0, 20),
        studentId: String(body.studentId).slice(0, 20),
        phone: body.phone ? String(body.phone).replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '',
        campus: body.campus || '望江校区',
        avatar: String(body.name).slice(0, 1),
        joinedAt: new Date().toISOString().slice(0, 10)
      };
      db.users.push(user);
      writeDB(db);
      return sendJSON(res, 201, { ok: true, data: user });
    }
    return fail(res, 404, '接口不存在');
  }

  if (resource === 'orders' && method === 'GET') {
    return sendJSON(res, 200, { ok: true, data: db.orders });
  }

  return fail(res, 404, '接口不存在: ' + url.pathname);
}

/* --------------------------------- Server -------------------------------- */
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    try {
      await handleAPI(req, res, url);
    } catch (err) {
      console.error('[api] error:', err);
      if (!res.headersSent) fail(res, 500, err.message || '服务器内部错误');
    }
    return;
  }
  serveStatic(res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`校易站服务已启动: http://localhost:${PORT}`);
  console.log(`API 地址: http://localhost:${PORT}/api/bootstrap`);
});
