const http = require('http');
const path = require('path');
const { createStorage, loadEnvFiles } = require('./storage');

const root = path.join(__dirname, '..');
loadEnvFiles(root);

const PORT = Number(process.env.API_PORT || 3001);
const DB_PATH = path.join(__dirname, 'database.json');

// 为不同业务记录生成可读性较高的 id，例如 prediction-时间戳-随机串。
function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// 统一生成 yyyy-mm-dd 日期，打卡和预测记录会用到。
function today() {
  return new Date().toISOString().slice(0, 10);
}

// 统一 JSON 响应格式，同时开放 CORS，方便 Vite 前端调用本地 API。
function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

// 读取 POST 请求体并解析成 JSON。所有新增类接口都会经过这里。
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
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
  });
}

function createServer(storage) {
  return http.createServer(async (req, res) => {
    // 浏览器跨域预检请求直接返回，避免前端 fetch 被 CORS 拦截。
    if (req.method === 'OPTIONS') {
      send(res, 204, {});
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    try {
      // 数据库状态接口：前端用它展示当前存储类型和各集合数量。
      if (req.method === 'GET' && pathname === '/api/db/status') {
        send(res, 200, { ok: true, ...(await storage.status()) });
        return;
      }

      // 岗位收藏列表：只返回 favorite_jobs 表里的 job_id 数组。
      if (req.method === 'GET' && pathname === '/api/jobs/favorites') {
        send(res, 200, await storage.getFavorites());
        return;
      }

      // 新增岗位收藏：前端传入 jobId，存储层负责写入 JSON 或 MySQL。
      if (req.method === 'POST' && pathname === '/api/jobs/favorites') {
        const body = await readBody(req);
        send(res, 200, { list: await storage.addFavorite(body.jobId) });
        return;
      }

      // 取消岗位收藏：从路径中解析 jobId，再从 favorite_jobs 删除。
      if (req.method === 'DELETE' && pathname.startsWith('/api/jobs/favorites/')) {
        const jobId = decodeURIComponent(pathname.split('/').pop());
        send(res, 200, { list: await storage.deleteFavorite(jobId) });
        return;
      }

      // 申论金句列表：读取 app_items 中 collection=sentences 的数据。
      if (req.method === 'GET' && pathname === '/api/sentences') {
        send(res, 200, await storage.list('sentences'));
        return;
      }

      // 新增申论金句：后端补充 id 和 createdAt，前端只需要提交业务字段。
      if (req.method === 'POST' && pathname === '/api/sentences') {
        const body = await readBody(req);
        const item = { id: createId('sentence'), createdAt: new Date().toISOString(), ...body };
        send(res, 201, await storage.add('sentences', item));
        return;
      }

      // 删除申论金句：根据 id 删除对应 collection 中的记录。
      if (req.method === 'DELETE' && pathname.startsWith('/api/sentences/')) {
        const id = decodeURIComponent(pathname.split('/').pop());
        await storage.delete('sentences', id);
        send(res, 200, { ok: true });
        return;
      }

      // 预测历史列表：读取 app_items 中 collection=predictions 的数据。
      if (req.method === 'GET' && pathname === '/api/predictions') {
        send(res, 200, await storage.list('predictions'));
        return;
      }

      // 新增预测记录：保存分数、岗位层级、百分位和进面概率等结果。
      if (req.method === 'POST' && pathname === '/api/predictions') {
        const body = await readBody(req);
        const item = { id: createId('prediction'), date: today(), ...body };
        send(res, 201, await storage.add('predictions', item));
        return;
      }

      // 上岸经验列表：读取用户自定义经验。
      if (req.method === 'GET' && pathname === '/api/experiences') {
        send(res, 200, await storage.list('experiences'));
        return;
      }

      // 新增上岸经验：保存经验标题、阶段计划、资料评价等结构化内容。
      if (req.method === 'POST' && pathname === '/api/experiences') {
        const body = await readBody(req);
        const item = { id: createId('experience'), createdAt: new Date().toISOString(), ...body };
        send(res, 201, await storage.add('experiences', item));
        return;
      }

      // 每日任务列表：读取 studyTasks 集合，前端映射成任务卡片。
      if (req.method === 'GET' && pathname === '/api/study/tasks') {
        send(res, 200, await storage.list('studyTasks'));
        return;
      }

      // 切换任务完成状态：路径格式为 /api/study/tasks/{id}/toggle。
      if (req.method === 'POST' && pathname.startsWith('/api/study/tasks/') && pathname.endsWith('/toggle')) {
        const taskId = pathname.split('/')[4];
        send(res, 200, await storage.toggleTask(taskId));
        return;
      }

      // 打卡记录列表：读取 checkins 集合，用于显示近期打卡和总次数。
      if (req.method === 'GET' && pathname === '/api/study/checkins') {
        send(res, 200, await storage.list('checkins'));
        return;
      }

      // 新增打卡记录：后端补充 id 和日期，再写入 checkins 集合。
      if (req.method === 'POST' && pathname === '/api/study/checkins') {
        const body = await readBody(req);
        const item = { id: createId('checkin'), date: today(), ...body };
        send(res, 201, await storage.add('checkins', item));
        return;
      }

      send(res, 404, { error: 'API route not found' });
    } catch (error) {
      send(res, 500, { error: error.message });
    }
  });
}

async function main() {
  // createStorage 会根据 .env 中 DB_CLIENT 决定使用 MySQL 还是 JSON 文件。
  const storage = await createStorage(DB_PATH);
  const server = createServer(storage);

  server.listen(PORT, '127.0.0.1', () => {
    console.log(`API server connected to ${storage.type} database at http://127.0.0.1:${PORT}`);
    console.log(`Database location: ${storage.location}`);
  });
}

main().catch(error => {
  console.error('Failed to start API server:', error.message);
  process.exit(1);
});
