import { db } from './db.js';

const baseNowMs = Date.now();
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 実行日を基準に日本時間（JST）の日付文字列（YYYY-MM-DD）を返す
 */
function formatJstDate(offsetDays = 0) {
  const d = new Date(baseNowMs + JST_OFFSET_MS + offsetDays * DAY_MS);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * 実行日を基準に日本時間（JST）の日時文字列（YYYY-MM-DD HH:MM:SS）を返す
 */
function formatJstDateTime(offsetDays = 0) {
  const d = new Date(baseNowMs + JST_OFFSET_MS + offsetDays * DAY_MS);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

function seed() {
  db.exec('BEGIN');
  try {
    // 外部キー制約に従い、子テーブルから順に全件削除し採番もリセットする
    db.prepare('DELETE FROM loans').run();
    db.prepare('DELETE FROM items').run();
    db.prepare('DELETE FROM users').run();
    db.prepare('DELETE FROM categories').run();
    db.prepare(
      "DELETE FROM sqlite_sequence WHERE name IN ('loans', 'items', 'users', 'categories')"
    ).run();

    // 1. categories（4件）
    const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
    const categoryNames = ['ノートPC', 'モニター', 'プロジェクター', 'その他'];
    const categoryIds = {};

    for (const name of categoryNames) {
      const result = insertCategory.run(name);
      categoryIds[name] = Number(result.lastInsertRowid);
    }

    // 2. items（12件：各カテゴリ3件、lent 3件・retired 1件・available 8件）
    const insertItem = db.prepare(
      'INSERT INTO items (code, name, category_id, status, note) VALUES (?, ?, ?, ?, ?)'
    );
    const itemsData = [
      // ノートPC（3件）
      {
        code: 'PC-0001',
        name: 'ThinkPad X1 Carbon Gen11',
        category: 'ノートPC',
        status: 'lent',
        note: 'ACアダプター付属',
      },
      {
        code: 'PC-0002',
        name: 'MacBook Pro 14インチ',
        category: 'ノートPC',
        status: 'available',
        note: 'USB-Cケーブル付属',
      },
      {
        code: 'PC-0003',
        name: 'Let’s note SV1',
        category: 'ノートPC',
        status: 'available',
        note: null,
      },
      // モニター（3件）
      {
        code: 'MON-0001',
        name: 'Dell 27インチ 4Kモニター',
        category: 'モニター',
        status: 'lent',
        note: 'HDMIケーブル付属',
      },
      {
        code: 'MON-0002',
        name: 'LG 24インチ フルHDモニター',
        category: 'モニター',
        status: 'available',
        note: null,
      },
      {
        code: 'MON-0003',
        name: 'ASUS 15.6インチ モバイルモニター',
        category: 'モニター',
        status: 'available',
        note: '専用ケースあり',
      },
      // プロジェクター（3件）
      {
        code: 'PRJ-0001',
        name: 'EPSON モバイルプロジェクター EB-1785W',
        category: 'プロジェクター',
        status: 'lent',
        note: 'リモコン・バッグ付属',
      },
      {
        code: 'PRJ-0002',
        name: 'Anker Nebula Capsule 3',
        category: 'プロジェクター',
        status: 'available',
        note: '三脚付き',
      },
      {
        code: 'PRJ-0003',
        name: 'RICOH 超短焦点プロジェクター',
        category: 'プロジェクター',
        status: 'available',
        note: '大会議室用',
      },
      // その他（3件）
      {
        code: 'ETC-0001',
        name: 'Logicool Webカメラ C920n',
        category: 'その他',
        status: 'available',
        note: null,
      },
      {
        code: 'ETC-0002',
        name: 'Jabra 会議用スピーカーフォン',
        category: 'その他',
        status: 'available',
        note: 'Bluetoothドングル付属',
      },
      {
        code: 'ETC-0003',
        name: 'Pocket Wi-Fi ルーター',
        category: 'その他',
        status: 'retired',
        note: 'バッテリー劣化のため廃棄済み',
      },
    ];

    const itemIds = {};
    for (const item of itemsData) {
      const result = insertItem.run(
        item.code,
        item.name,
        categoryIds[item.category],
        item.status,
        item.note
      );
      itemIds[item.code] = Number(result.lastInsertRowid);
    }

    // 3. users（管理者1名、一般社員3名）
    // パスワードのハッシュ化は後で実装するため、仮の文字列を設定
    const placeholderPasswordHash = 'DUMMY_PASSWORD_HASH';
    const insertUser = db.prepare(
      'INSERT INTO users (name, email, department, role, password_hash) VALUES (?, ?, ?, ?, ?)'
    );
    const usersData = [
      {
        name: '山田 太郎',
        email: 'admin@example.com',
        department: '総務部',
        role: 'admin',
      },
      {
        name: '田中 花子',
        email: 'tanaka@example.com',
        department: '開発部',
        role: 'user',
      },
      {
        name: '鈴木 一郎',
        email: 'suzuki@example.com',
        department: '営業部',
        role: 'user',
      },
      {
        name: '佐藤 美咲',
        email: 'sato@example.com',
        department: '企画部',
        role: 'user',
      },
    ];

    const userIds = {};
    for (const user of usersData) {
      const result = insertUser.run(
        user.name,
        user.email,
        user.department,
        user.role,
        placeholderPasswordHash
      );
      userIds[user.email] = Number(result.lastInsertRowid);
    }

    // 4. loans（貸出中3件：うち昨日=延滞1件・今日1件、返却済み2件）
    const insertLoan = db.prepare(
      'INSERT INTO loans (item_id, user_id, lent_at, due_date, returned_at) VALUES (?, ?, ?, ?, ?)'
    );
    const loansData = [
      // 貸出中①：返却予定日が昨日（延滞）
      {
        itemCode: 'PC-0001',
        userEmail: 'tanaka@example.com',
        lentAt: formatJstDateTime(-8),
        dueDate: formatJstDate(-1),
        returnedAt: null,
      },
      // 貸出中②：返却予定日が今日
      {
        itemCode: 'MON-0001',
        userEmail: 'tanaka@example.com',
        lentAt: formatJstDateTime(-7),
        dueDate: formatJstDate(0),
        returnedAt: null,
      },
      // 貸出中③：返却予定日が7日後
      {
        itemCode: 'PRJ-0001',
        userEmail: 'suzuki@example.com',
        lentAt: formatJstDateTime(-1),
        dueDate: formatJstDate(7),
        returnedAt: null,
      },
      // 返却済み①
      {
        itemCode: 'PC-0002',
        userEmail: 'suzuki@example.com',
        lentAt: formatJstDateTime(-14),
        dueDate: formatJstDate(-7),
        returnedAt: formatJstDateTime(-8),
      },
      // 返却済み②
      {
        itemCode: 'MON-0002',
        userEmail: 'sato@example.com',
        lentAt: formatJstDateTime(-10),
        dueDate: formatJstDate(-3),
        returnedAt: formatJstDateTime(-4),
      },
    ];

    for (const loan of loansData) {
      insertLoan.run(
        itemIds[loan.itemCode],
        userIds[loan.userEmail],
        loan.lentAt,
        loan.dueDate,
        loan.returnedAt
      );
    }

    db.exec('COMMIT');
    console.log('サンプルデータの投入が完了しました。');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('サンプルデータの投入に失敗しました:', err);
    process.exitCode = 1;
  }
}

seed();
