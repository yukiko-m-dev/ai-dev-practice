import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

// データベースファイルのパスを指定（server/database.db）
// 環境変数 DB_PATH があればそれを使い、なければ従来の database.db を使う
const dbPath =
  process.env.DB_PATH || path.join(import.meta.dirname, 'database.db');

// データベース接続の初期化
export const db = new DatabaseSync(dbPath);

// 外部キー制約を有効化
db.exec('PRAGMA foreign_keys = ON;');

// categories（カテゴリ）テーブルを作成
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );
`);

// items（備品）テーブルを作成
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'lent', 'retired')),
    note TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

// users（社員）テーブルを作成
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    department TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    password_hash TEXT NOT NULL
  );
`);

// loans（貸出）テーブルを作成
db.exec(`
  CREATE TABLE IF NOT EXISTS loans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    lent_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    due_date TEXT NOT NULL,
    returned_at TEXT,
    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

