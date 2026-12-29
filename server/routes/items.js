import express from 'express';
import { db } from '../db.js';
import { AppError } from '../errors.js';

const router = express.Router();

/**
 * 備品登録・更新の入力値を検証し、正規化した値を返す
 * @param {Record<string, unknown>} body
 * @param {{ requireCode?: boolean }} [options]
 */
function validateItemInput(body, { requireCode = false } = {}) {
  const { code, name, category_id, note } = body ?? {};
  const details = [];

  if (requireCode && (typeof code !== 'string' || !/^[A-Z]{2,4}-[0-9]{4}$/.test(code))) {
    details.push({
      field: 'code',
      message: '備品コードは「英大文字2〜4文字-数字4桁」で入力してください',
    });
  }

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (typeof name !== 'string' || trimmedName.length < 1 || trimmedName.length > 50) {
    details.push({
      field: 'name',
      message: '備品名は1〜50文字で入力してください',
    });
  }

  const parsedCategoryId =
    typeof category_id === 'number'
      ? category_id
      : typeof category_id === 'string' && /^[1-9]\d*$/.test(category_id.trim())
        ? Number(category_id.trim())
        : NaN;

  const categoryExists =
    Number.isInteger(parsedCategoryId) &&
    parsedCategoryId > 0 &&
    Boolean(db.prepare('SELECT id FROM categories WHERE id = ?').get(parsedCategoryId));

  if (!categoryExists) {
    details.push({
      field: 'category_id',
      message: 'カテゴリを選択してください',
    });
  }

  if (note !== undefined && note !== null && (typeof note !== 'string' || note.length > 200)) {
    details.push({
      field: 'note',
      message: '備考は200文字以内で入力してください',
    });
  }

  if (details.length > 0) {
    throw AppError.validation(details);
  }

  return {
    code,
    name: trimmedName,
    categoryId: parsedCategoryId,
    note: note === undefined || note === null || note === '' ? null : note,
  };
}

/**
 * ID を指定して備品の基本情報（カテゴリ名付き）を 1 件取得する
 * @param {number} id
 */
function findItemSummaryById(id) {
  return db
    .prepare(
      `SELECT
         i.id,
         i.code,
         i.name,
         i.category_id,
         c.name AS category_name,
         i.status,
         i.note
       FROM items i
       INNER JOIN categories c ON i.category_id = c.id
       WHERE i.id = ?`
    )
    .get(id);
}

// GET /api/items: 備品一覧・キーワード検索（retired を除く）を取得する
router.get('/', (req, res) => {
  const rawKeyword = typeof req.query.keyword === 'string' ? req.query.keyword : '';
  const trimmedKeyword = rawKeyword.trim();

  const conditions = ['i.status != ?'];
  const params = ['retired'];

  if (trimmedKeyword) {
    const escapedKeyword = trimmedKeyword.replace(/[\\%_]/g, '\\$&');
    const likePattern = `%${escapedKeyword}%`;
    conditions.push("(i.name LIKE ? ESCAPE '\\' OR i.code LIKE ? ESCAPE '\\')");
    params.push(likePattern, likePattern);
  }

  const whereClause = conditions.join(' AND ');

  const items = db
    .prepare(
      `SELECT
         i.id,
         i.code,
         i.name,
         i.category_id,
         c.name AS category_name,
         i.status,
         i.note
       FROM items i
       INNER JOIN categories c ON i.category_id = c.id
       WHERE ${whereClause}
       ORDER BY i.id ASC`
    )
    .all(...params);

  res.status(200).json({
    items,
    total: items.length,
  });
});

// GET /api/items/:id: 備品詳細（貸出中なら借りている社員名と返却予定日を含む）を取得する
router.get('/:id', (req, res) => {
  const row = db
    .prepare(
      `SELECT
         i.id,
         i.code,
         i.name,
         i.category_id,
         c.name AS category_name,
         i.status,
         i.note,
         l.id AS loan_id,
         l.user_id AS loan_user_id,
         u.name AS loan_user_name,
         l.lent_at AS loan_lent_at,
         l.due_date AS loan_due_date
       FROM items i
       INNER JOIN categories c ON i.category_id = c.id
       LEFT JOIN loans l ON l.item_id = i.id AND l.returned_at IS NULL
       LEFT JOIN users u ON l.user_id = u.id
       WHERE i.id = ?
       ORDER BY l.id DESC
       LIMIT 1`
    )
    .get(req.params.id);

  if (!row) {
    throw AppError.notFound('備品');
  }

  const item = {
    id: row.id,
    code: row.code,
    name: row.name,
    category_id: row.category_id,
    category_name: row.category_name,
    status: row.status,
    note: row.note,
    loan:
      row.status === 'lent' && row.loan_id !== null
        ? {
            id: row.loan_id,
            user_id: row.loan_user_id,
            user_name: row.loan_user_name,
            lent_at: row.loan_lent_at,
            due_date: row.loan_due_date,
          }
        : null,
  };

  res.json(item);
});

// POST /api/items: 備品登録を行う
router.post('/', (req, res) => {
  const input = validateItemInput(req.body, { requireCode: true });

  const existing = db
    .prepare('SELECT id FROM items WHERE code = ?')
    .get(input.code);
  if (existing) {
    throw AppError.conflict('この備品コードはすでに使われています');
  }

  const result = db
    .prepare('INSERT INTO items (code, name, category_id, note) VALUES (?, ?, ?, ?)')
    .run(input.code, input.name, input.categoryId, input.note);

  const created = findItemSummaryById(Number(result.lastInsertRowid));
  res.status(201).json(created);
});

// PUT /api/items/:id: 備品更新（name・category_id・note）を行う
router.put('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT id FROM items WHERE id = ?')
    .get(req.params.id);

  if (!existing) {
    throw AppError.notFound('備品');
  }

  const input = validateItemInput(req.body, { requireCode: false });

  db.prepare(
    'UPDATE items SET name = ?, category_id = ?, note = ? WHERE id = ?'
  ).run(input.name, input.categoryId, input.note, existing.id);

  const updated = findItemSummaryById(existing.id);
  res.status(200).json(updated);
});

// DELETE /api/items/:id: 備品の廃棄（status を retired に変更）を行う
router.delete('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT id, status FROM items WHERE id = ?')
    .get(req.params.id);

  if (!existing) {
    throw AppError.notFound('備品');
  }

  if (existing.status === 'lent') {
    throw AppError.conflict('貸出中の備品は廃棄できません');
  }

  db.prepare('UPDATE items SET status = ? WHERE id = ?').run('retired', existing.id);

  res.status(204).send();
});

export default router;
