# Memo API

メモシステム用の簡易JSON APIサーバです（Node.js / Express / Prisma / MySQL）。
認証・認可はなく、ローカルでの動作を想定しています。

> **本READMEのコマンドは、すべて Windows の PowerShell 7 で実行する前提で記載しています。**
> - 長いコマンドはバッククォート（`` ` ``）で改行しています。
> - コマンドはプロジェクトのルートフォルダ（`package.json` があるフォルダ）で実行してください。
> - Windows 標準の PowerShell 5.1 では `curl` が別コマンド（`Invoke-WebRequest`）の別名になっており、本READMEの curl コマンドが動作しません。必ず PowerShell 7（`pwsh`）を使用してください。

## ディレクトリ構成

```
.
├── sql/
│   ├── 01_create_database.sql   # データベース memo_db 作成
│   ├── 02_create_table.sql      # テーブル memos 作成
│   └── 03_insert_test_data.sql  # テストデータ投入
├── src/
│   ├── prisma/
│   │   └── schema.prisma        # Prisma スキーマ
│   ├── lib/prisma.js            # PrismaClient (環境変数から接続URLを組み立て)
│   ├── validators/memo.js       # 入力チェック
│   ├── routes/memos.js          # CRUD エンドポイント
│   ├── middlewares/errorHandler.js
│   ├── app.js                   # Express アプリ定義
│   └── server.js                # 起動エントリポイント
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## データ仕様

テーブル `memos`（DB: `memo_db`）

| カラム    | 型                       | 説明            |
|-----------|--------------------------|-----------------|
| `id`      | INT (AUTO_INCREMENT, PK) | 1から始まる連番 |
| `content` | VARCHAR(16) NOT NULL     | 1〜16文字       |

JSON

```json
{ "id": 1, "content": "牛乳を買う" }
```

## 前提条件

- Windows + PowerShell 7 以上
  - バージョン確認: `$PSVersionTable.PSVersion`（Major が 7 以上であること）
  - 未導入の場合: `winget install --id Microsoft.PowerShell` でインストールし、`pwsh` で起動
- Node.js 20 以上（npm 同梱）
- MySQL 8.x がローカルで起動していること（`localhost:3306`）
- `mysql` コマンドが PowerShell から実行できること
  - 実行できない場合は、MySQL の `bin` フォルダ（例: `C:\Program Files\MySQL\MySQL Server 8.0\bin`）を環境変数 `Path` に追加してください
- `curl` コマンドが使えること（Windows 10 以降は標準搭載）
  - 確認: `Get-Command curl` の `CommandType` が `Application` であること（`Alias` の場合は PowerShell 5.1 で実行しています）

### PowerShell の事前設定

日本語の文字化けを防ぐため、PowerShell を開いたら最初に次を実行してください（そのウィンドウの間だけ有効）。

```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```

`npm` 実行時に「このシステムではスクリプトの実行が無効になっている」エラーが出る場合は、次を一度だけ実行してください。

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## セットアップ手順

### 1. 依存パッケージのインストール

```powershell
npm install
```

`postinstall` で `prisma generate` が自動実行され、Prisma Client が生成されます。

### 2. データベース・テーブル・テストデータの作成

PowerShell では `<`（入力リダイレクト）が使えないため、`mysql` の `source` コマンドで SQL ファイルを実行します。
各コマンドでパスワードを聞かれるので、MySQL の root パスワードを入力してください。

```powershell
mysql -u root -p --default-character-set=utf8mb4 `
  -e "source sql/01_create_database.sql"

mysql -u root -p --default-character-set=utf8mb4 `
  -e "source sql/02_create_table.sql"

mysql -u root -p --default-character-set=utf8mb4 `
  -e "source sql/03_insert_test_data.sql"
```

> `03_insert_test_data.sql` はテーブルを空にしてから投入するため、何度実行しても id は 1 から振り直されます。

確認:

```powershell
mysql -u root -p --default-character-set=utf8mb4 `
  -e "SELECT * FROM memo_db.memos"
```

### 3. 環境変数の設定

`.env.example` を複製して `.env` を作成します。

```powershell
Copy-Item .env.example .env
```

`.env` を自分の MySQL の接続情報に合わせて編集します（例: `notepad .env`）。

| 変数          | 説明             | 例          |
|---------------|------------------|-------------|
| `DB_HOST`     | MySQL ホスト     | `localhost` |
| `DB_PORT`     | MySQL ポート     | `3306`      |
| `DB_USER`     | MySQL ユーザー   | `root`      |
| `DB_PASSWORD` | MySQL パスワード | `password`  |
| `DB_NAME`     | データベース名   | `memo_db`   |
| `PORT`        | APサーバのポート | `3000`      |

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=memo_db
PORT=3000
```

> - `DB_PASSWORD` に `@` `:` `/` などの記号が含まれていても、URLエンコードせずそのまま記載できます（コード側で変換します）。
> - `#` や空白を含む場合は `.env` の仕様上コメント扱いされるため、`DB_PASSWORD="p@ss#1"` のようにダブルクォートで囲んでください。
> - 認証エラーになる場合は `mysql -u root -p` でログインできるパスワードと一致しているか確認してください。
> - `.env` は `.gitignore` によりGit管理対象外です。

## サーバの起動

起動の前提：MySQL が起動していて、上記セットアップが完了していること。

```powershell
npm start
```

開発時（ファイル変更で自動再起動）:

```powershell
npm run dev
```

`Memo API server listening on http://localhost:3000` と表示されれば起動完了です。
停止は `Ctrl + C` です。

## APIエンドポイント

| メソッド | パス         | 内容     | 成功時 |
|----------|--------------|----------|--------|
| GET      | `/memos`     | 一覧取得 | 200    |
| GET      | `/memos/:id` | 1件取得  | 200    |
| POST     | `/memos`     | 作成     | 201    |
| PUT      | `/memos/:id` | 1件更新  | 200    |
| DELETE   | `/memos/:id` | 1件削除  | 204    |

エラー時: 入力不正 `400`、該当なし `404`、サーバエラー `500`。

## curl での動作確認

サーバを起動した状態で、**別の PowerShell 7 ウィンドウ**から実行します（事前設定の文字コード指定も忘れずに）。

> **PowerShell での注意点**
> - POST / PUT の JSON はコマンド内に直接記述し、パイプ（`|`）で `curl` の標準入力に渡しています（`--data-binary "@-"`）。
>   `-d` の引数に日本語を直接書くと、Windows ではコマンド引数の文字コードの関係で文字化けすることがあるためです。
> - PowerShell 7 はパイプで渡す文字列を UTF-8 で送信するため、日本語もそのまま送れます。

### 1. 一覧取得

```powershell
curl -i http://localhost:3000/memos
```

```json
[{"id":1,"content":"牛乳を買う"},{"id":2,"content":"会議資料を作成する"}, ...]
```

### 2. IDを指定して1件取得

```powershell
curl -i http://localhost:3000/memos/1
```

```json
{"id":1,"content":"牛乳を買う"}
```

### 3. 作成

```powershell
'{"content":"新しいメモ"}' | curl -i -X POST http://localhost:3000/memos `
  -H "Content-Type: application/json" `
  --data-binary "@-"
```

```json
{"id":6,"content":"新しいメモ"}
```

### 4. IDを指定して1件更新

```powershell
'{"content":"豆乳を買う"}' | curl -i -X PUT http://localhost:3000/memos/1 `
  -H "Content-Type: application/json" `
  --data-binary "@-"
```

```json
{"id":1,"content":"豆乳を買う"}
```

### 5. IDを指定して1件削除

```powershell
curl -i -X DELETE http://localhost:3000/memos/1
```

`HTTP/1.1 204 No Content`（ボディなし）が返ります。

### エラー例

```powershell
# 17文字以上 → 400
'{"content":"12345678901234567"}' | curl -i -X POST http://localhost:3000/memos `
  -H "Content-Type: application/json" `
  --data-binary "@-"
# {"errors":["content は1〜16文字で指定してください"]}

# 存在しないID → 404
curl -i http://localhost:3000/memos/9999
# {"error":"メモが見つかりません"}
```

> バッククォート（`` ` ``）の直後に空白があると改行として認識されずエラーになります。コピー時に行末へ空白が入らないよう注意してください。