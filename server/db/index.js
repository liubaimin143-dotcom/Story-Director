/**
 * My Story - 数据库初始化模块
 * 使用 better-sqlite3 进行 SQLite 数据库操作
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;

/**
 * 初始化数据库连接
 * @returns {Database} 数据库实例
 */
export function initDatabase() {
  if (db) {
    return db;
  }

  // 确保 data 目录存在
  const dataDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('[DB] 创建数据目录:', dataDir);
  }

  // 创建数据库连接
  const dbPath = path.join(dataDir, 'my-story.db');
  db = new Database(dbPath);
  console.log('[DB] 数据库连接成功:', dbPath);

  // 启用外键约束
  db.pragma('foreign_keys = ON');
  console.log('[DB] 外键约束已启用');

  // 执行 schema
  const schemaPath = path.join(__dirname, 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema);
    console.log('[DB] Schema 执行成功');
  } else {
    console.error('[DB] Schema 文件不存在:', schemaPath);
  }

  return db;
}

/**
 * 获取数据库实例
 * @returns {Database} 数据库实例
 */
export function getDatabase() {
  if (!db) {
    return initDatabase();
  }
  return db;
}

/**
 * 关闭数据库连接
 */
export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    console.log('[DB] 数据库连接已关闭');
  }
}

export default {
  initDatabase,
  getDatabase,
  closeDatabase
};
