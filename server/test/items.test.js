import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../db.js';
import { app } from '../index.js';

let server;
let baseUrl;
let defaultCategoryId;
let secondCategoryId;
let activeLoanItem;
const createdCategoryIds = [];
let tempUserId = null;
let tempLentItemId = null;
let tempLoanId = null;

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  return { status: res.status, body };
}

function jsonRequest(method, path, payload) {
  return request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

describe('備品 API テスト（docs/test-cases.md 準拠）', () => {
  before(async () => {
    db.prepare('DELETE FROM items WHERE code LIKE ?').run('TST-%');

    let categories = db.prepare('SELECT id FROM categories ORDER BY id ASC').all();
    if (categories.length < 2) {
      const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
      for (const name of ['テストカテゴリ1', 'テストカテゴリ2']) {
        const existing = db.prepare('SELECT id FROM categories WHERE name = ?').get(name);
        if (!existing) {
          const result = insertCategory.run(name);
          createdCategoryIds.push(Number(result.lastInsertRowid));
        }
      }
      categories = db.prepare('SELECT id FROM categories ORDER BY id ASC').all();
    }
    assert.ok(categories.length >= 2, 'テスト前提として categories が2件以上必要です');
    defaultCategoryId = categories[0].id;
    secondCategoryId = categories[1].id;

    activeLoanItem = db
      .prepare(
        `SELECT l.item_id, u.name AS user_name, l.due_date
         FROM loans l
         INNER JOIN items i ON l.item_id = i.id
         INNER JOIN users u ON l.user_id = u.id
         WHERE l.returned_at IS NULL AND i.status = ?
         LIMIT 1`
      )
      .get('lent');

    if (!activeLoanItem) {
      const userRes = db
        .prepare(
          'INSERT INTO users (name, email, department, role, password_hash) VALUES (?, ?, ?, ?, ?)'
        )
        .run('テスト 太郎', 'tst-user@example.com', '開発部', 'user', 'DUMMY_HASH');
      tempUserId = Number(userRes.lastInsertRowid);

      const itemRes = db
        .prepare('INSERT INTO items (code, name, category_id, status) VALUES (?, ?, ?, ?)')
        .run('LNT-9001', '貸出中テスト備品', defaultCategoryId, 'lent');
      tempLentItemId = Number(itemRes.lastInsertRowid);

      const loanRes = db
        .prepare('INSERT INTO loans (item_id, user_id, due_date) VALUES (?, ?, ?)')
        .run(tempLentItemId, tempUserId, '2099-12-31');
      tempLoanId = Number(loanRes.lastInsertRowid);

      activeLoanItem = {
        item_id: tempLentItemId,
        user_name: 'テスト 太郎',
        due_date: '2099-12-31',
      };
    }

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterEach(() => {
    db.prepare('DELETE FROM items WHERE code LIKE ?').run('TST-%');
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('No.1 POST /api/items（正常）: 必須項目をすべて指定すると 201 が返る', async () => {
    const res = await jsonRequest('POST', '/api/items', {
      code: 'TST-0001',
      name: 'テスト備品1',
      category_id: defaultCategoryId,
    });

    assert.equal(res.status, 201);
    assert.equal(typeof res.body.id, 'number');
    assert.equal(res.body.code, 'TST-0001');
    assert.equal(res.body.name, 'テスト備品1');
    assert.equal(res.body.category_id, defaultCategoryId);
    assert.equal(res.body.status, 'available');
    assert.equal(res.body.note, null);
  });

  it('No.2 POST /api/items（異常）: name が空の場合 400 と所定のメッセージを返す', async () => {
    const res = await jsonRequest('POST', '/api/items', {
      code: 'TST-0002',
      name: '',
      category_id: defaultCategoryId,
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.message, '入力内容に誤りがあります');
    assert.deepEqual(res.body.error.details, [
      { field: 'name', message: '備品名は1〜50文字で入力してください' },
    ]);
  });

  it('No.3 POST /api/items（境界）: name が50文字なら 201、51文字なら 400 を返す', async () => {
    const name50 = 'あ'.repeat(50);
    const okRes = await jsonRequest('POST', '/api/items', {
      code: 'TST-0003',
      name: name50,
      category_id: defaultCategoryId,
    });

    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.name, name50);

    const name51 = 'あ'.repeat(51);
    const ngRes = await jsonRequest('POST', '/api/items', {
      code: 'TST-0004',
      name: name51,
      category_id: defaultCategoryId,
    });

    assert.equal(ngRes.status, 400);
    assert.equal(ngRes.body.error.code, 'VALIDATION_ERROR');
    assert.equal(ngRes.body.error.message, '入力内容に誤りがあります');
    assert.deepEqual(ngRes.body.error.details, [
      { field: 'name', message: '備品名は1〜50文字で入力してください' },
    ]);
  });

  it('No.4 POST /api/items（異常）: 同じ code の登録は 409 と所定のメッセージを返す', async () => {
    const first = await jsonRequest('POST', '/api/items', {
      code: 'TST-0005',
      name: '重複テスト備品',
      category_id: defaultCategoryId,
    });
    assert.equal(first.status, 201);

    const dup = await jsonRequest('POST', '/api/items', {
      code: 'TST-0005',
      name: '重複テスト備品2',
      category_id: defaultCategoryId,
    });

    assert.equal(dup.status, 409);
    assert.equal(dup.body.error.code, 'CONFLICT');
    assert.equal(dup.body.error.message, 'この備品コードはすでに使われています');
  });

  it('No.5 DELETE /api/items/:id（異常）: 貸出中の備品は 409 と所定のメッセージを返す', async () => {
    const res = await request(`/api/items/${activeLoanItem.item_id}`, { method: 'DELETE' });

    assert.equal(res.status, 409);
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.equal(res.body.error.message, '貸出中の備品は廃棄できません');
  });

  it('No.6 DELETE /api/items/:id（正常）: 貸出中でない備品を指定すると 204 を返し retired になる', async () => {
    const created = await jsonRequest('POST', '/api/items', {
      code: 'TST-0006',
      name: '廃棄テスト備品',
      category_id: defaultCategoryId,
    });
    assert.equal(created.status, 201);

    const delRes = await request(`/api/items/${created.body.id}`, { method: 'DELETE' });

    assert.equal(delRes.status, 204);
    assert.equal(delRes.body, null);

    const after = db.prepare('SELECT status FROM items WHERE id = ?').get(created.body.id);
    assert.equal(after.status, 'retired');
  });

  it('No.7 PUT /api/items/:id（正常）: 存在する備品を更新すると 200 と更新後データを返す', async () => {
    const created = await jsonRequest('POST', '/api/items', {
      code: 'TST-0007',
      name: '更新前備品',
      category_id: defaultCategoryId,
      note: '更新前備考',
    });
    assert.equal(created.status, 201);

    const res = await jsonRequest('PUT', `/api/items/${created.body.id}`, {
      name: '更新後備品',
      category_id: secondCategoryId,
      note: '更新後備考',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.id, created.body.id);
    assert.equal(res.body.code, 'TST-0007');
    assert.equal(res.body.name, '更新後備品');
    assert.equal(res.body.category_id, secondCategoryId);
    assert.equal(res.body.note, '更新後備考');
  });

  it('No.8 PUT /api/items/:id（異常）: 存在しない備品を指定すると 404 と所定のメッセージを返す', async () => {
    const res = await jsonRequest('PUT', '/api/items/999999', {
      name: '存在しない備品',
      category_id: defaultCategoryId,
      note: '',
    });

    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
    assert.equal(res.body.error.message, '指定された備品は存在しません');
  });

  it('No.9 GET /api/categories（正常）: 200 とカテゴリ一覧を返す', async () => {
    const res = await request('/api/categories');

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length >= 2);
    assert.equal(typeof res.body[0].id, 'number');
    assert.equal(typeof res.body[0].name, 'string');
  });

  it('No.10 GET /api/items（正常）: 200 と retired を除く一覧を返す', async () => {
    const availableRes = await jsonRequest('POST', '/api/items', {
      code: 'TST-0010',
      name: '一覧表示テスト備品',
      category_id: defaultCategoryId,
    });
    assert.equal(availableRes.status, 201);

    const retiredRes = await jsonRequest('POST', '/api/items', {
      code: 'TST-0011',
      name: '一覧除外テスト備品',
      category_id: defaultCategoryId,
    });
    assert.equal(retiredRes.status, 201);
    const delRes = await request(`/api/items/${retiredRes.body.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 204);

    const res = await request('/api/items');

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.items));
    assert.equal(res.body.total, res.body.items.length);
    assert.equal(res.body.items.some((item) => item.status === 'retired'), false);
    assert.equal(res.body.items.some((item) => item.code === 'TST-0010'), true);
    assert.equal(res.body.items.some((item) => item.code === 'TST-0011'), false);
  });

  it('No.11 GET /api/items/:id（正常・貸出可）: 200 と loan が null の詳細を返す', async () => {
    const created = await jsonRequest('POST', '/api/items', {
      code: 'TST-0012',
      name: '詳細テスト備品',
      category_id: defaultCategoryId,
      note: '詳細メモ',
    });
    assert.equal(created.status, 201);

    const res = await request(`/api/items/${created.body.id}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.id, created.body.id);
    assert.equal(res.body.code, 'TST-0012');
    assert.equal(res.body.status, 'available');
    assert.equal(res.body.loan, null);
  });

  it('No.12 GET /api/items/:id（正常・貸出中）: 200 と loan に社員名と返却予定日を含む詳細を返す', async () => {
    const res = await request(`/api/items/${activeLoanItem.item_id}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'lent');
    assert.ok(res.body.loan);
    assert.equal(res.body.loan.user_name, activeLoanItem.user_name);
    assert.equal(res.body.loan.due_date, activeLoanItem.due_date);
  });

  it('No.13 GET /api/items/:id（異常）: 存在しない備品を指定すると 404 と所定のメッセージを返す', async () => {
    const res = await request('/api/items/999999');

    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
    assert.equal(res.body.error.message, '指定された備品は存在しません');
  });

  it('No.14 POST /api/items（異常）: code が形式不正の場合 400 と所定のメッセージを返す', async () => {
    const res = await jsonRequest('POST', '/api/items', {
      code: 'pc-0001',
      name: '形式不正テスト備品',
      category_id: defaultCategoryId,
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.message, '入力内容に誤りがあります');
    assert.deepEqual(res.body.error.details, [
      { field: 'code', message: '備品コードは「英大文字2〜4文字-数字4桁」で入力してください' },
    ]);
  });

  it('No.15 POST /api/items（異常）: 存在しない category_id の場合 400 と所定のメッセージを返す', async () => {
    const res = await jsonRequest('POST', '/api/items', {
      code: 'TST-0015',
      name: 'カテゴリ不正テスト備品',
      category_id: 999999,
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.message, '入力内容に誤りがあります');
    assert.deepEqual(res.body.error.details, [
      { field: 'category_id', message: 'カテゴリを選択してください' },
    ]);
  });

  it('No.16 POST /api/items（境界）: note が200文字なら 201、201文字なら 400 と所定のメッセージを返す', async () => {
    const note200 = 'あ'.repeat(200);
    const okRes = await jsonRequest('POST', '/api/items', {
      code: 'TST-0016',
      name: '備考境界テスト備品',
      category_id: defaultCategoryId,
      note: note200,
    });

    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.note, note200);

    const note201 = 'あ'.repeat(201);
    const ngRes = await jsonRequest('POST', '/api/items', {
      code: 'TST-0017',
      name: '備考境界超過テスト備品',
      category_id: defaultCategoryId,
      note: note201,
    });

    assert.equal(ngRes.status, 400);
    assert.equal(ngRes.body.error.code, 'VALIDATION_ERROR');
    assert.equal(ngRes.body.error.message, '入力内容に誤りがあります');
    assert.deepEqual(ngRes.body.error.details, [
      { field: 'note', message: '備考は200文字以内で入力してください' },
    ]);
  });

  it('No.17 PUT /api/items/:id（異常）: name が空の場合 400 と所定のメッセージを返す', async () => {
    const created = await jsonRequest('POST', '/api/items', {
      code: 'TST-0018',
      name: '更新エラーテスト備品',
      category_id: defaultCategoryId,
    });
    assert.equal(created.status, 201);

    const res = await jsonRequest('PUT', `/api/items/${created.body.id}`, {
      name: '',
      category_id: defaultCategoryId,
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.message, '入力内容に誤りがあります');
    assert.deepEqual(res.body.error.details, [
      { field: 'name', message: '備品名は1〜50文字で入力してください' },
    ]);
  });

  it('No.18 PUT /api/items/:id（正常）: code を含めて更新しても code は変更されない', async () => {
    const created = await jsonRequest('POST', '/api/items', {
      code: 'TST-0019',
      name: 'コード不変テスト備品',
      category_id: defaultCategoryId,
    });
    assert.equal(created.status, 201);

    const res = await jsonRequest('PUT', `/api/items/${created.body.id}`, {
      code: 'CHG-9999',
      name: 'コード不変テスト備品（更新後）',
      category_id: secondCategoryId,
      note: null,
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.code, 'TST-0019');
    assert.equal(res.body.name, 'コード不変テスト備品（更新後）');
  });

  it('No.19 DELETE /api/items/:id（異常）: 存在しない備品を指定すると 404 と所定のメッセージを返す', async () => {
    const res = await request('/api/items/999999', { method: 'DELETE' });

    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
    assert.equal(res.body.error.message, '指定された備品は存在しません');
  });
});
