# メモシステム APサーバ

Node.js + Express + Prisma + MySQL で作ったメモ用の REST API です。

## 前提
- Node.js 18.18 以上
- MySQL 8 系がローカルで起動していること

## 起動手順

```bash
# 1. 依存パッケージのインストール
npm install

# 2. DB・ユーザー・テーブルの作成とサンプルデータの投入
mysql -u root -p < sql/01_create_database.sql
mysql -u root -p < sql/02_create_table.sql
mysql -u root -p < sql/03_insert_sample.sql

# 3. 環境変数ファイルの作成（必要に応じて接続情報を編集）
cp .env.example .env

# 4. Prisma Client の生成
npm run prisma:generate

# 5. サーバ起動（http://localhost:3000）
npm start
```

## API

| メソッド | パス | 機能 | 成功時 |
|---|---|---|---|
| GET | `/api/memos` | 一覧（新しい順） | 200 |
| POST | `/api/memos` | 作成 | 201 |
| PUT | `/api/memos/:id` | 更新 | 200 |
| DELETE | `/api/memos/:id` | 削除 | 204 |

- リクエストボディ（作成・更新）：`{ "content": "本文" }`
- 本文は必須、前後の空白を除いて 1〜16 文字
- エラー時：`{ "message": "エラー内容" }`（400 / 404 / 500）

### レスポンス例

```json
{
  "id": 1,
  "content": "牛乳を買う",
  "createdAt": "2026-12-04T11:50:00.000Z",
  "updatedAt": "2026-12-04T11:50:00.000Z"
}
```

## 動作確認（curl）

```bash
# 一覧
curl http://localhost:3000/api/memos

# 作成
curl -X POST http://localhost:3000/api/memos \
  -H "Content-Type: application/json" \
  -d '{"content":"買い物リスト"}'

# 更新
curl -X PUT http://localhost:3000/api/memos/1 \
  -H "Content-Type: application/json" \
  -d '{"content":"牛乳とパンを買う"}'

# 削除
curl -X DELETE http://localhost:3000/api/memos/1
```

## ディレクトリ構成

```
memo-api/
├── package.json
├── .env.example
├── prisma/
│   └── schema.prisma          # Prisma スキーマ
├── sql/
│   ├── 01_create_database.sql # DB・ユーザー作成
│   ├── 02_create_table.sql    # テーブル作成
│   └── 03_insert_sample.sql   # サンプルデータ（3件）
└── src/
    ├── server.js              # 起動
    ├── app.js                 # Express 設定（CORS・ルーティング）
    ├── prisma.js              # PrismaClient
    ├── routes/memos.js        # CRUD API
    ├── validators/memo.js     # 入力チェック
    └── middlewares/errorHandler.js
```
