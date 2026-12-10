import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

// データベースファイルのパスを指定（server/database.db）
const dbPath = path.join(import.meta.dirname, 'database.db');

// データベース接続の初期化
export const db = new DatabaseSync(dbPath);

// 外部キー制約を有効化
db.exec('PRAGMA foreign_keys = ON;');