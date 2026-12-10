・システムの概要

社内のノートPC・プロジェクターなどの備品について、総務部の管理者が貸出・返却を記録し、社員が自分の借りている備品を確認できるシステムです。これまで紙の台帳で管理していたため、「誰が何を借りているか分からない」「返却期限を過ぎても返ってこない」という問題がありました。


・技術スタック

Antigravity / Node.js v24 / React（Vite）/ react-router-dom / Express / node:sqlite / express-session / Git・GitHub

・ディレクトリ構成

ai-dev-practice/
├── PROJECT_RULES.md      ← AI に渡すプロジェクトのルール
├── client/               ← React + Vite（pages/・api/client.js・components/Layout.jsx）
├── server/               ← Express + node:sqlite（index.js・db.js・seed.js・routes/・test/）
└── docs/                 ← チェックシート・AI作業ログ・テスト結果・障害管理表など

・コーディング規約

ES Modules、DB アクセスは db.js の db を使う、SQL は必ずプレースホルダ、エラーは詳細設計書 2章の形式）

・使ってはいけないもの

sqlite3・better-sqlite3 などの別ライブラリ、ORM、指定外の npm パッケージ
