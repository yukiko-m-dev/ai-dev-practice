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

## B-2 server/routes/categories.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書3章、index.js
・プロンプト（要約）：基本設計書3章をもとにai-dev-practice/server/routesにGET /api/categoriesを実装したファイルを作ってください。
権限チェックはまだ実装しなくてよいです
共通エラーハンドラはindex.jsにあります
・自分で確認したこと：ルート、SQL文、API疎通確認 →　OK
・採用／修正／不採用：採用
・学んだこと：APIルーターは、他のルートを邪魔しないよう、共通ミドルウェアの後・エラーハンドラの前に置くのが基本形。順番が大事。

## B-2 server/routes/items.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書3章、index.js
・プロンプト（要約）：基本設計書3章をもとにai-dev-practice/server/routesにGET /api/itemsを実装したファイルを作ってください。
検索、権限チェックはまだ実装しなくてよいです
共通エラーハンドラはindex.jsにあります
・自分で確認したこと：ルート、SQL文、API疎通確認 →　OK
・採用／修正／不採用：採用
・学んだこと：元のテーブル名を先に書き、そのあとに別名を続けるとテーブルを別名で呼ぶことができる。

## B-2 server/routes/items.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書3章、index.js
・プロンプト（要約）：基本設計書3章をもとにai-dev-practice/server/routesにGET /api/items/:idを実装したファイルを作ってください。
権限チェックはまだ実装しなくてよいです
共通エラーハンドラはindex.jsにあります
・自分で確認したこと：ルート、SQL文、プレースホルダ、API疎通確認　→　OK　／　API のエラー応答　→　NG（修正を指示）
・採用／修正／不採用：修正して採用
・学んだこと： LIMITは、結果を最大で何行（何件）まで取り出すか」を制限する命令

## B-2 server/routes/items.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書、詳細設計書1,2章、items.js、index.js
・プロンプト（要約）：基本設計書、詳細設計書1,2章をもとにitems.jsにPOST /api/itemsを実装してください。
検索、権限チェックはまだ実装しなくてよいです
共通エラーハンドラはindex.jsにあります
・自分で確認したこと：SQL文、プレースホルダ、エラー処理、入力チェック  →　OK
・採用／修正／不採用：採用
・学んだこと：.test() は、文字列が正規表現（ルール）に当てはまるかどうかを、true / false で判定するメソッド

## B-2 server/routes/items.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書、詳細設計書1,2章、items.js、index.js、db.js
・プロンプト（要約）：基本設計書、詳細設計書1,2章をもとにitems.jsにPUT /api/items/:idを実装してください。今すでに書いてあるコードは維持したままにしてください。
検索、権限チェックはまだ実装しなくてよいです
共通エラーハンドラはindex.jsにあります
・自分で確認したこと：SQL文、プレースホルダ、エラー処理、入力チェック →　OK
・採用／修正／不採用：採用
・学んだこと：POSTとPUTのコードは共通する処理がいくつもある。

## B-2 server/routes/items.js
・渡したコンテキスト：PROJECT_RULES.md、基本設計書、詳細設計書1,2章、items.js、index.js、db.js
・プロンプト（要約）：基本設計書、詳細設計書1,2章をもとにitems.jsにDELETE /api/items/:id を実装してください。今すでに書いてあるコードは維持したままにしてください。
検索、権限チェックはまだ実装しなくてよいです
共通エラーハンドラはindex.jsにあります
成功時は204を返してください
・自分で確認したこと：SQL文、プレースホルダ、エラー処理、入力チェック →　OK
・採用／修正／不採用：採用
・学んだこと：成功時ステータス204は、レスポンスボディを返さないので.json()は使わず、.send()で空レスポンスを返す。

## B-2 server/routes/items.js、index.js、errors.js
・渡したコンテキスト：PROJECT_RULES.md、詳細設計書1,2章、items.js、index.js
・プロンプト（要約）：入力チェックとエラー応答の共通化（例：AppError クラスとエラーハンドラ）を 提案してください
・自分で確認したこと：入力チェック、エラー処理 →　OK
・採用／修正／不採用：採用
・学んだこと：クラスはオブジェクトを作るための関数みたいなもの

## B-2 server/test/items.test.js
・渡したコンテキスト：items.js、index.js、errors.js、test-cases.md
・プロンプト（要約）：ai-dev-practice/docs/test-cases.mdに API テストケース一覧を作りました。
GET /api/categories・GET /api/items（検索なし。retired を除く全件）・GET /api/items/:id・POST・PUT・DELETE /api/items/:idをitems.jsに実装したのでテストをしたいです。
このケースでserver/test/にテストを書いてください。足りないケースがあれば提案してください。
・自分で確認したこと：テストケース →　NG（修正を指示）
・採用／修正／不採用：修正して採用
・学んだこと：設計書をよく読んで、どのようなケースがあるかを考え、テストケースの一覧をつくる。

## B-2 server/routes/items.js
・渡したコンテキスト：PROJECT_RULES.md、詳細設計書2章、items.js
・プロンプト（要約）：詳細設計書4章に従って、items.jsにキーワード検索を実装してください。
・自分で確認したこと：SQL文、プレースホルダ、レスポンス →　OK
・採用／修正／不採用：採用
・学んだこと：\は特殊文字を普通の文字列扱いにする。


