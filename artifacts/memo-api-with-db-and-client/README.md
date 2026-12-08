# Memo API

XXシステムで利用する簡易JSONデータを返すAPサーバです（Node.js / Express / Prisma / MySQL）。

## ディレクトリ構成

```
sql/                      DB・テーブル作成、テストデータ投入用SQL
src/
  prisma/schema.prisma    Prismaスキーマ
  prisma/client.js        PrismaClient
  routes/memos.js         CRUD API
  app.js                  Expressアプリ設定
  server.js               起動エントリポイント
client/                   API動作確認用Webページ
.env.example              環境変数のひな形
```

## JSONスキーマ

```json
{ "id": 1, "content": "1〜16文字（必須）" }
```

## 前提

| 項目 | バージョン |
|---|---|
| PowerShell | 7.3 以上（curlの引数受け渡しのため） |
| Node.js | 20.6 以上（`--env-file` を利用） |
| MySQL | 8.x（ローカルで起動済み、`mysql` コマンドにPATHが通っていること） |
| curl | Windows 10以降に標準搭載の `curl.exe` |

## セットアップ手順

PowerShell 7 でプロジェクトのルートディレクトリに移動して実行します。

### 1. 依存パッケージのインストール

```powershell
npm install
```

`postinstall` で `prisma generate` が自動実行され、Prisma Clientが生成されます。

### 2. 環境変数ファイルの作成

```powershell
Copy-Item .env.example .env
```

`.env` の `DATABASE_URL` を自分のMySQLのユーザー・パスワードに合わせて編集します。

```
DATABASE_URL="mysql://root:password@localhost:3306/memo_db"
PORT=3000
```

### 3. データベース・テーブル作成とテストデータ投入

PowerShellは `<` リダイレクトが使えないため、`source` で実行します（都度パスワードを入力）。

```powershell
mysql -u root -p --default-character-set=utf8mb4 -e "source sql/01_create_database.sql"
mysql -u root -p --default-character-set=utf8mb4 -e "source sql/02_create_table.sql"
mysql -u root -p --default-character-set=utf8mb4 -e "source sql/03_insert_test_data.sql"
```

## サーバの起動

### 起動の前提

- MySQLが起動していること
- 上記セットアップ（`npm install`、`.env` 作成、SQL実行）が完了していること

### 起動手順

```powershell
npm start
```

`Server listening on http://localhost:3000` と表示されれば起動完了です。停止は `Ctrl + C`。
ファイル変更時に自動再起動したい場合は `npm run dev` を使います。

## APIエンドポイント

| 処理 | メソッド | パス | 成功時 |
|---|---|---|---|
| 一覧取得 | GET | `/api/memos` | 200 |
| 1件取得 | GET | `/api/memos/:id` | 200 |
| 作成 | POST | `/api/memos` | 201 |
| 更新 | PUT | `/api/memos/:id` | 200 |
| 削除 | DELETE | `/api/memos/:id` | 204（ボディなし） |

エラー時は `{ "error": "メッセージ" }` を返します（400: 入力不正 / 404: 該当なし / 500: サーバエラー）。

## curlでAPIをたたく手順

サーバ起動中に、別のPowerShell 7ウィンドウで実行します。
PowerShell 7では `curl` は `curl.exe` を指しますが、明示のため `curl.exe` と記載しています。

### 1. 一覧取得

```powershell
curl.exe http://localhost:3000/api/memos
```

### 2. 1件取得（ID=1）

```powershell
curl.exe http://localhost:3000/api/memos/1
```

### 3. 作成

```powershell
curl.exe -X POST http://localhost:3000/api/memos -H "Content-Type: application/json" -d '{"content":"new memo"}'
```

### 4. 更新（ID=1）

```powershell
curl.exe -X PUT http://localhost:3000/api/memos/1 -H "Content-Type: application/json" -d '{"content":"updated memo"}'
```

### 5. 削除（ID=1）

```powershell
curl.exe -i -X DELETE http://localhost:3000/api/memos/1
```

`-i` を付けるとステータス `204 No Content` を確認できます。

> 日本語を送る場合はコンソールの文字コード問題を避けるため、UTF-8で保存したJSONファイルを
> `-d "@body.json"` で指定するか、下記のWebページを利用してください。

## Webページから操作

サーバ起動後、ブラウザで http://localhost:3000/ を開きます（`client/` を配信しています）。
ID・Contentを入力し、5つのボタンで各APIを実行すると、ステータスとレスポンスが表示されます。
`client/index.html` を直接ブラウザで開いた場合は `http://localhost:3000` のAPIを呼び出します（CORS許可済み）。
