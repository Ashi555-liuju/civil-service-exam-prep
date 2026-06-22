const fs = require('fs');
const path = require('path');

const DEFAULT_DB = {
  favorites: [],
  sentences: [],
  predictions: [],
  experiences: [],
  studyTasks: [],
  checkins: []
};

const COLLECTIONS = ['sentences', 'predictions', 'experiences', 'studyTasks', 'checkins'];

// 读取 .env 配置文件，把数据库连接信息写入 process.env。
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const equalsIndex = trimmed.indexOf('=');
    if (equalsIndex === -1) continue;

    const key = trimmed.slice(0, equalsIndex).trim();
    let value = trimmed.slice(equalsIndex + 1).trim();
    if (!key || process.env[key] !== undefined) continue;

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

// 同时支持项目根目录 .env 和 server/.env，便于不同部署方式复用。
function loadEnvFiles(rootDir) {
  loadEnvFile(path.join(rootDir, '.env'));
  loadEnvFile(path.join(rootDir, 'server', '.env'));
}

// JSON 存储兜底：如果 server/database.json 不存在，则创建默认结构。
function ensureJsonDb(jsonPath) {
  if (!fs.existsSync(jsonPath)) {
    fs.writeFileSync(jsonPath, JSON.stringify(DEFAULT_DB, null, 2));
  }
}

// 规范化数据库结构，保证每个集合都是数组，避免读取旧数据时报错。
function normalizeDb(db) {
  const normalized = { ...DEFAULT_DB, ...(db || {}) };
  for (const key of Object.keys(DEFAULT_DB)) {
    if (!Array.isArray(normalized[key])) normalized[key] = [];
  }
  return normalized;
}

// 读取 JSON 数据库，并自动补齐缺失集合。
function readJsonDb(jsonPath) {
  ensureJsonDb(jsonPath);
  return normalizeDb(JSON.parse(fs.readFileSync(jsonPath, 'utf8')));
}

// 写回 JSON 数据库前再次规范化，保证文件结构稳定。
function writeJsonDb(jsonPath, db) {
  fs.writeFileSync(jsonPath, JSON.stringify(normalizeDb(db), null, 2));
}

// 统一生成 created_at 字段。优先使用业务数据中的 createdAt 或 date。
function getCreatedAt(item) {
  const value = item && (item.createdAt || item.date);
  const date = value ? new Date(value) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return safeDate.toISOString().slice(0, 19).replace('T', ' ');
}

// 通过 .env 中 DB_CLIENT=mysql 判断是否启用 MySQL。
function isMysqlEnabled() {
  return String(process.env.DB_CLIENT || '').toLowerCase() === 'mysql';
}

// 转义数据库名，防止数据库名称中存在反引号导致 SQL 错误。
function escapeIdentifier(identifier) {
  return `\`${String(identifier).replace(/`/g, '``')}\``;
}

class JsonStorage {
  constructor(jsonPath) {
    this.type = 'json';
    this.location = jsonPath;
    this.jsonPath = jsonPath;
    ensureJsonDb(jsonPath);
  }

  async status() {
    const db = readJsonDb(this.jsonPath);
    return {
      type: this.type,
      database: this.location,
      stats: {
        favoritesCount: db.favorites.length,
        sentencesCount: db.sentences.length,
        predictionsCount: db.predictions.length,
        experiencesCount: db.experiences.length,
        tasksCount: db.studyTasks.length,
        checkinsCount: db.checkins.length
      }
    };
  }

  async getFavorites() {
    return readJsonDb(this.jsonPath).favorites;
  }

  // JSON 模式下新增岗位收藏，只保存岗位 id，并放到数组最前面。
  async addFavorite(jobId) {
    const db = readJsonDb(this.jsonPath);
    if (jobId && !db.favorites.includes(jobId)) db.favorites.unshift(jobId);
    writeJsonDb(this.jsonPath, db);
    return db.favorites;
  }

  // JSON 模式下取消收藏，过滤掉对应 jobId。
  async deleteFavorite(jobId) {
    const db = readJsonDb(this.jsonPath);
    db.favorites = db.favorites.filter(id => id !== jobId);
    writeJsonDb(this.jsonPath, db);
    return db.favorites;
  }

  // 通用列表读取：sentences、predictions、experiences、studyTasks、checkins 共用。
  async list(collection) {
    return readJsonDb(this.jsonPath)[collection] || [];
  }

  // 通用新增：用 id 去重后插入到数组最前面，模拟数据库 upsert。
  async add(collection, item) {
    const db = readJsonDb(this.jsonPath);
    db[collection] = [item, ...(db[collection] || []).filter(existing => existing.id !== item.id)];
    writeJsonDb(this.jsonPath, db);
    return item;
  }

  // 通用删除：根据 id 删除对应集合中的记录。
  async delete(collection, id) {
    const db = readJsonDb(this.jsonPath);
    db[collection] = (db[collection] || []).filter(item => item.id !== id);
    writeJsonDb(this.jsonPath, db);
  }

  // 切换任务状态：checked 和 completed 同步取反，兼容前端两种字段。
  async toggleTask(taskId) {
    const db = readJsonDb(this.jsonPath);
    db.studyTasks = db.studyTasks.map(task => (
      task.id === taskId ? { ...task, checked: !task.checked, completed: !task.checked } : task
    ));
    writeJsonDb(this.jsonPath, db);
    return db.studyTasks;
  }
}

class MysqlStorage {
  constructor(pool, config, jsonPath) {
    this.type = 'mysql';
    this.pool = pool;
    this.config = config;
    this.jsonPath = jsonPath;
    this.location = `${config.host}:${config.port}/${config.database}`;
  }

  async init() {
    // favorite_jobs 单独建表，因为岗位收藏结构固定，只需要保存 job_id。
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS favorite_jobs (
        job_id VARCHAR(191) NOT NULL PRIMARY KEY,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // app_items 是通用业务表：collection 区分模块，payload 保存完整 JSON。
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS app_items (
        collection VARCHAR(64) NOT NULL,
        id VARCHAR(191) NOT NULL,
        payload LONGTEXT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (collection, id),
        INDEX idx_collection_created_at (collection, created_at)
      ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 首次启用 MySQL 时，可把 JSON 文件中的初始化数据迁移进数据库。
    if (process.env.MYSQL_SEED_JSON !== 'false') {
      await this.seedFromJson();
    }
  }

  // 将 JSON 兜底数据导入 MySQL，避免切换数据库后初始数据丢失。
  async seedFromJson() {
    const db = readJsonDb(this.jsonPath);
    for (const jobId of db.favorites) {
      await this.pool.execute('INSERT IGNORE INTO favorite_jobs (job_id) VALUES (?)', [jobId]);
    }

    for (const collection of COLLECTIONS) {
      for (const item of db[collection]) {
        await this.insertItem(collection, item, true);
      }
    }
  }

  // 返回数据库类型、连接位置和各模块记录数，供前端展示连接状态。
  async status() {
    const [[favoritesRow]] = await this.pool.query('SELECT COUNT(*) AS count FROM favorite_jobs');
    const [rows] = await this.pool.query(`
      SELECT collection, COUNT(*) AS count
      FROM app_items
      GROUP BY collection
    `);
    const counts = Object.fromEntries(rows.map(row => [row.collection, Number(row.count)]));

    return {
      type: this.type,
      database: this.location,
      stats: {
        favoritesCount: Number(favoritesRow.count),
        sentencesCount: counts.sentences || 0,
        predictionsCount: counts.predictions || 0,
        experiencesCount: counts.experiences || 0,
        tasksCount: counts.studyTasks || 0,
        checkinsCount: counts.checkins || 0
      }
    };
  }

  // 查询岗位收藏，按收藏时间倒序返回 job_id 数组。
  async getFavorites() {
    const [rows] = await this.pool.query('SELECT job_id FROM favorite_jobs ORDER BY created_at DESC');
    return rows.map(row => row.job_id);
  }

  // 新增收藏使用 INSERT IGNORE，避免同一岗位重复收藏时报错。
  async addFavorite(jobId) {
    if (jobId) await this.pool.execute('INSERT IGNORE INTO favorite_jobs (job_id) VALUES (?)', [jobId]);
    return this.getFavorites();
  }

  // 取消收藏时按 job_id 删除 favorite_jobs 中的记录。
  async deleteFavorite(jobId) {
    await this.pool.execute('DELETE FROM favorite_jobs WHERE job_id = ?', [jobId]);
    return this.getFavorites();
  }

  // 通用列表查询：根据 collection 读取 payload，并还原为 JSON 对象。
  async list(collection) {
    const [rows] = await this.pool.query(
      'SELECT payload FROM app_items WHERE collection = ? ORDER BY created_at DESC',
      [collection]
    );
    return rows.map(row => JSON.parse(row.payload));
  }

  // 通用新增/更新入口，具体 SQL 由 insertItem 封装。
  async add(collection, item) {
    await this.insertItem(collection, item, false);
    return item;
  }

  // 通用写入逻辑：collection + id 是联合主键，支持新增或覆盖更新。
  async insertItem(collection, item, ignoreExisting) {
    const payload = JSON.stringify(item);
    const createdAt = getCreatedAt(item);
    const sql = ignoreExisting
      ? 'INSERT IGNORE INTO app_items (collection, id, payload, created_at) VALUES (?, ?, ?, ?)'
      : `INSERT INTO app_items (collection, id, payload, created_at)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE payload = VALUES(payload), created_at = VALUES(created_at)`;
    await this.pool.execute(sql, [collection, item.id, payload, createdAt]);
  }

  // 通用删除逻辑：按 collection 和 id 精确删除某条业务记录。
  async delete(collection, id) {
    await this.pool.execute('DELETE FROM app_items WHERE collection = ? AND id = ?', [collection, id]);
  }

  // MySQL 模式下切换任务状态：读取全部任务，修改目标任务，再逐条写回。
  async toggleTask(taskId) {
    const tasks = await this.list('studyTasks');
    const nextTasks = tasks.map(task => (
      task.id === taskId ? { ...task, checked: !task.checked, completed: !task.checked } : task
    ));
    for (const task of nextTasks) {
      await this.insertItem('studyTasks', task, false);
    }
    return nextTasks;
  }
}

async function createMysqlStorage(jsonPath) {
  let mysql;
  try {
    // mysql2/promise 提供 Promise 风格 API，便于 async/await 写数据库逻辑。
    mysql = require('mysql2/promise');
  } catch (error) {
    throw new Error('DB_CLIENT=mysql requires the mysql2 package. Run npm install first.');
  }

  const config = {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'civil_service_exam_prep'
  };

  // 先用普通连接确保数据库存在，因为连接池需要指定已存在的 database。
  const bootstrap = await mysql.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    multipleStatements: false
  });
  await bootstrap.query(
    `CREATE DATABASE IF NOT EXISTS ${escapeIdentifier(config.database)} DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await bootstrap.end();

  // 连接池用于后续 API 请求，避免每次请求都重新建立数据库连接。
  const pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    waitForConnections: true,
    connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
    charset: 'utf8mb4'
  });

  const storage = new MysqlStorage(pool, config, jsonPath);
  await storage.init();
  return storage;
}

async function createStorage(jsonPath) {
  // 根据环境变量选择 MySQL 或 JSON。MySQL 用于正式持久化，JSON 用于开发兜底。
  if (isMysqlEnabled()) {
    return createMysqlStorage(jsonPath);
  }
  return new JsonStorage(jsonPath);
}

module.exports = {
  createStorage,
  loadEnvFiles
};
