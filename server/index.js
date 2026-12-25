import express from 'express';
import session from 'express-session';
import './db.js';
import { AppError } from './errors.js';
import categoriesRouter from './routes/categories.js';
import itemsRouter from './routes/items.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 0. 秘密鍵（SESSION_SECRET）が未設定の場合はサーバーを起動しない
if (!process.env.SESSION_SECRET) {
  console.error('ERROR: SESSION_SECRET 環境変数が設定されていません。.env ファイル等を確認してください。');
  process.exit(1); // 異常終了コード 1 でプログラムを終了する
}

// 1. JSONデータの受け取り設定
app.use(express.json());

// 2. セッションの設定（express-session）
// ※本番環境で使う場合は secure: true などの設定が必要です
app.use(
  session({
    secret: process.env.SESSION_SECRET,// 未設定チェックを通っているのでそのまま使える
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // HTTPSを使う場合は true に変更
      httpOnly: true, //JavaScriptからCookieを盗まれないようにする
      sameSite: 'lax', // CSRF対策などのためのSameSite設定
      maxAge: 1000 * 60 * 60 * 24, // 24時間
    },
  })
);

// 3. 動作確認用のエンドポイント
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running successfully!' });
});

// --- ここに今後ルーティングやAPIを追加していきます ---
app.use('/api/categories', categoriesRouter);
app.use('/api/items', itemsRouter);

// 4. 共通エラーハンドラ（すべてのルーティングの「最後」に記述）
app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    const errorBody = {
      code: err.code,
      message: err.message,
    };
    if (err.details) {
      errorBody.details = err.details;
    }
    return res.status(err.status).json({ error: errorBody });
  }

  //詳細なエラー内容はサーバーのコンソールだけに記録する
  console.error('--- INTERNAL_ERROR ---');
  console.error(err.stack); // サーバーのコンソールにエラーログを出力

  //クライアントには決まったフォーマットで返す
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'サーバーでエラーが発生しました',
    },
  });
});


// 5. サーバー起動（直接実行されたときのみ起動し、テストからは app を import できるようにする）
if (import.meta.main) {
  app.listen(PORT, () => {
    console.log(`サーバーが起動しました: http://localhost:${PORT}`);
  });
}

export { app };