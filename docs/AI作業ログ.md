## A-2 server/db.js

・渡したコンテキスト：PROJECT_RULES.md、基本設計書 1章
・プロンプト（要約）：以下の内容でdb.jsのコードを作ってください。
node:sqlite の DatabaseSync で接続し、PRAGMA foreign_keys = ON を設定して db を export
・自分で確認したこと：内容確認　→　OK 
・採用／修正／不採用：採用
・学んだこと：Node.js のバージョンによって書き方が少し異なること

## A-2 server/index.js

・渡したコンテキスト：PROJECT_RULES.md、基本設計書 1章
・プロンプト（要約）：以下の内容でindex.jsのコードを作ってください。
　Express（3001番）・JSON の受け取り・express-session・/api/health・共通エラーハンドラ（500 応答）
・自分で確認したこと：Express（3001番）・JSON の受け取り・express-session・/api/　health　→　OK ／　共通エラーハンドラ（500 応答）→ NG（修正を指示）
・採用／修正／不採用：修正して採用
・学んだこと：エラーハンドラでは、err, req, res, nextの4つの引数を書く必要がある。

## A-2 server/index.js

・渡したコンテキスト：server/index.js、詳細設計書5章
「express-session の Cookie は httpOnly: true、sameSite: 'lax'。秘密鍵は環境変数 SESSION_SECRET から読み、未設定ならサーバーを起動しない」の部分
・プロンプト（要約）：index.jsは、以下を満たしていますか？
express-session の Cookie は httpOnly: true、sameSite: 'lax'。秘密鍵は環境変数 SESSION_SECRET から読み、未設定ならサーバーを起動しない
・自分で確認したこと：内容確認、SESSION_SECRETを設定してサーバーが起動するか、SESSION_SECRETが未設定ならサーバーは起動しないか　→　OK 
・採用／修正／不採用：sameSite: 'lax'。秘密鍵は環境変数 SESSION_SECRET から読み、未設定ならサーバーを起動しないの部分が未設定だったため、その部分の提案を採用
・学んだこと：秘密鍵がコードに直接書いてあると危険

## A-2 client/vite.config.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書 1章
・プロンプト（要約）：以下の条件を満たすように、vite.config.jsを書き換えてください
　vite.config.js に /api → http://localhost:3001 のプロキシ
・自分で確認したこと：内容確認、ブラウザからの疎通確認（5173番経由で3001番へリクエストが届くことの確認）　→　OK 
・採用／修正／不採用：採用
・学んだこと：開発中は、localhost:5173 に送ったものをViteが裏で localhost:3001 に横流ししてくれる。
　本番公開後は、同じドメインで両方動くので、URLの書き換えが一切不要になる。

## A-2 client/src/api/client.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書 1章、詳細設計書 2章
・プロンプト（要約）：以下の内容を満たしたclient.jsを作ってください。
　fetch をラップし、エラー時は詳細設計書 2章の error を投げる共通関数
・自分で確認したこと：内容確認、エラーコード、エラーメッセージ　→　OK
・採用／修正／不採用：採用
・学んだこと：...は中身をバラバラにして取り出す

## A-2 client/src/Layout.jsx
・渡したコンテキスト：PROJECT_RULES.md、基本設計書 1,4章
・プロンプト（要約）：以下の内容でLayout.jsxのコードを書いてください。
　画面一覧のルーティングと共通ヘッダー（各画面は「未実装」と表示する仮のものでよい）
・自分で確認したこと：共通ヘッダーにシステム名・ログイン中の社員名・ログアウトボタン・権限に応じたメニューがあるか　→　OK　／　管理者権限判定　→　NG（修正を指示）
・採用／修正／不採用：修正して採用
・学んだこと：Outletについて

## A-2 client/src/App.jsx
・渡したコンテキスト：PROJECT_RULES.md、基本設計書 1,4章、Layout.jsx
・プロンプト（要約）：以下の内容でApp.jsxのコードを書いてください。
　画面一覧のルーティングと共通ヘッダー（各画面は「未実装」と表示する仮のものでよい）
・自分で確認したこと：user,adminそれぞれの画面一覧、http://localhost:5173起動確認　→　OK
・採用／修正／不採用：採用
・学んだこと：JSXとJavaScriptの関数の引数の引き渡し方の違い

## B-1 server/db.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書2章、db.js
・プロンプト（要約）：基本設計書の２章とPROJECT_RULESをもとに、db.js にテーブル作成処理（CREATE TABLE IF NOT EXISTS）を書いてください
・自分で確認したこと：テーブル定義通りか　→ OK
・採用／修正／不採用：採用
・学んだこと：参照される側（親テーブル）を先に作り、外部キーを持つ側（子テーブル）を後から作る必要がある

## B-1 server/seed.js
・渡したコンテキスト：PROJECT_RULES.md、サンプルデータ・結合テスト・書式の 1章
・プロンプト（要約）：下記内容に従って、ai-dev-practice/server/seed.jsを作ってください。
パスワードのハッシュ化は後で実装するため、ここでは仮の文字列でよい
・自分で確認したこと：プレースホルダ、サンプルデータの内容通りか、テーブル削除の順番、入力チェック　→ OK
・採用／修正／不採用：採用
・学んだこと：getUTCMonth()は1月が0なので、+1する。
