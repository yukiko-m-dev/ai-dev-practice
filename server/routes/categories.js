import express from 'express';
import { db } from '../db.js';

const router = express.Router();

// GET /api/categories: カテゴリ一覧を取得する
router.get('/', (req, res) => {
  const categories = db
    .prepare('SELECT id, name FROM categories ORDER BY id ASC')
    .all();

  res.json(categories);
});

export default router;
