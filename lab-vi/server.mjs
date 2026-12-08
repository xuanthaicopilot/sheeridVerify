import { createServer } from 'node:http';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']]
]);
const scenarios = new Set(['ok', 'error']);
const hash = value => createHash('sha256').update(value).digest();

export function createLab({ port = 8787, password = randomBytes(18).toString('hex'), delayMs = 3000 } = {}) {
  if (typeof password !== 'string' || !password) throw new Error('Mật khẩu không hợp lệ');
  const expected = hash(password);
  const jobs = new Map();
  let nextId = 1;
  let active = null;
  let timer = null;
  let stopped = false;
  const log = (job, message) => job.events.push({ at: new Date().toISOString(), message });
  function drain() {
    if (stopped || active) return;
    const job = [...jobs.values()].find(j => j.state === 'queued');
    if (!job) return;
    active = job;
    job.state = 'running';
    log(job, 'Bắt đầu xử lý mô phỏng.');
    timer = setTimeout(() => {
      job.state = job.scenario === 'ok' ? 'completed' : 'failed';
      log(job, job.state === 'completed' ? 'Hoàn tất mô phỏng.' : 'Lỗi mô phỏng theo kịch bản.');
      active = null;
      timer = null;
      drain();
    }, delayMs);
  }
  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }
  async function readJson(req) {
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new Error('Yêu cầu JSON');
    let length = 0;
    const chunks = [];
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 2048) throw new Error('Yêu cầu quá lớn');
      chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }
  const server = createServer(async (req, res) => {
    try {
      const actualPort = server.address().port;
      const allowedHost = '127.0.0.1:' + actualPort;
      const origin = 'http://' + allowedHost;
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'");
      if (req.headers.host !== allowedHost || (req.headers.origin && req.headers.origin !== origin) || req.headers['sec-fetch-site'] === 'cross-site') {
        return json(res, 403, { message: 'Chỉ cho phép truy cập cục bộ.' });
      }
      const path = new URL(req.url, origin).pathname;
      if (req.method === 'GET' && assets.has(path)) {
        const [name, mime] = assets.get(path);
        const body = await readFile(new URL('./public/' + name, import.meta.url));
        res.writeHead(200, { 'Content-Type': mime });
        return res.end(body);
      }
      const supplied = req.headers['x-lab-password'];
      if (typeof supplied !== 'string' || !timingSafeEqual(hash(supplied), expected)) {
        return json(res, 401, { message: 'Mật khẩu phiên không đúng.' });
      }
      if (path === '/api/jobs' && req.method === 'GET') return json(res, 200, { jobs: [...jobs.values()] });
      if (req.method !== 'POST') return json(res, 404, { message: 'Không tìm thấy.' });
      let body;
      try { body = await readJson(req); } catch { return json(res, 400, { message: 'Dữ liệu không hợp lệ.' }); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return json(res, 400, { message: 'Dữ liệu không hợp lệ.' });
      if (path === '/api/jobs') {
        if (Object.keys(body).length !== 1 || !scenarios.has(body.scenario)) return json(res, 400, { message: 'Chỉ nhận kịch bản mô phỏng.' });
        if (jobs.size >= 50) return json(res, 409, { message: 'Đã đạt giới hạn 50 tác vụ; hãy xóa tác vụ đã kết thúc.' });
        const job = { id: String(nextId++), scenario: body.scenario, state: 'queued', events: [] };
        log(job, 'Đã thêm vào hàng đợi.');
        jobs.set(job.id, job);
        drain();
        return json(res, 202, { job });
      }
      const match = path.match(/^\/api\/jobs\/(\d+)\/(cancel|resume|delete)$/);
      if (!match) return json(res, 404, { message: 'Không tìm thấy.' });
      if (Object.keys(body).length) return json(res, 400, { message: 'Không nhận dữ liệu bổ sung.' });
      const job = jobs.get(match[1]);
      if (!job) return json(res, 404, { message: 'Không tìm thấy tác vụ.' });
      const action = match[2];
      if (action === 'cancel' && ['queued', 'running'].includes(job.state)) {
        if (job === active) { clearTimeout(timer); timer = null; active = null; }
        job.state = 'cancelled'; log(job, 'Đã dừng tác vụ.'); drain();
      } else if (action === 'resume' && job.state === 'cancelled') {
        jobs.delete(job.id); jobs.set(job.id, job);
        job.state = 'queued'; log(job, 'Đã đưa lại vào hàng đợi.'); drain();
      } else if (action === 'delete' && !['queued','running'].includes(job.state)) {
        jobs.delete(job.id);
      } else return json(res, 409, { message: 'Thao tác không phù hợp với trạng thái hiện tại.' });
      return json(res, 200, { ok: true });
    } catch {
      if (!res.headersSent) json(res, 500, { message: 'Lỗi nội bộ phòng kiểm thử.' });
      else res.destroy();
    }
  });
  server.requestTimeout = 10000;
  return {
    password,
    async start() {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', () => { server.off('error', reject); resolve(); });
      });
      return 'http://127.0.0.1:' + server.address().port;
    },
    async close() {
      stopped = true;
      clearTimeout(timer);
      if (server.listening) await new Promise((resolve, reject) => {
        server.close(err => err ? reject(err) : resolve());
        server.closeAllConnections();
      });
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = createLab();
  try {
    console.log('Phòng kiểm thử: ' + await app.start());
    console.log('Mật khẩu phiên: ' + app.password);
    console.log('Chỉ mô phỏng cục bộ. Nhấn Ctrl+C để dừng.');
    process.once('SIGINT', () => { void app.close(); });
    process.once('SIGTERM', () => { void app.close(); });
  } catch (error) {
    console.error('Không khởi động được:', error.code ?? error.message);
    process.exitCode = 1;
  }
}
