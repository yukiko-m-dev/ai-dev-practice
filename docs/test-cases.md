# API テストケース一覧

| No | 対象 | 種別 | 内容 | 期待結果 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | POST /api/items | 正常 | 必須項目をすべて指定 | 201 |
| 2 | POST /api/items | 異常 | name が空 | 400、所定のメッセージ |
| 3 | POST /api/items | 境界 | name が50文字／51文字 | 201／400 |
| 4 | POST /api/items | 異常 | 同じ code | 409、所定のメッセージ |
| 5 | DELETE /api/items/:id | 異常 | 貸出中の備品 | 409、所定のメッセージ |
| 6 | DELETE /api/items/:id | 正常 | 貸出中でない備品を指定 | 204 |
| 7 | PUT /api/items/:id | 正常 | 存在する備品 | 200 |
| 8 | PUT /api/items/:id | 異常 | 存在しない備品 | 404、所定のメッセージ |
| 9 | GET /api/categories | 正常 | カテゴリ一覧を取得 | 200、カテゴリ一覧が返る |
| 10 | GET /api/items | 正常 | 備品一覧を取得 | 200、retired を除く一覧が返る |
| 11 | GET /api/items/:id | 正常 | 貸出可の備品を指定 | 200、loan が null で返る |
| 12 | GET /api/items/:id | 正常 | 貸出中の備品を指定 | 200、loan に社員名と返却予定日を含む |
| 13 | GET /api/items/:id | 異常 | 存在しない備品を指定 | 404、所定のメッセージ |
| 14 | POST /api/items | 異常 | code が形式不正 | 400、所定のメッセージ |
| 15 | POST /api/items | 異常 | 存在しない category_id | 400、所定のメッセージ |
| 16 | POST /api/items | 境界 | note が200文字／201文字 | 201／400、所定のメッセージ |
| 17 | PUT /api/items/:id | 異常 | name が空 | 400、所定のメッセージ |
| 18 | PUT /api/items/:id | 正常 | code を含めて更新 | 200、code は変更されない |
| 19 | DELETE /api/items/:id | 異常 | 存在しない備品を指定 | 404、所定のメッセージ |
