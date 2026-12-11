# メモAPI（Express + Prisma + MySQL）

JWT認証付きでメモのCRUDを提供するWeb 3層システムです（ローカル実行前提）。

| 層 | 技術 |
|---|---|
| プレゼンテーション | `client/`（HTML / CSS / JavaScript） |
| アプリケーション | Node.js + Express + Prisma（`src/`） |
| データ | MySQL（`memo_db`） |

## ディレクトリ構成

```
sql/
  01_create_database.sql   # データベース作成
  02_create_tables.sql     # テーブル作成
  03_insert_test_data.sql  # テストデータ投入
src/
  prisma/schema.prisma     # Prismaスキーマ
  server.js                # エントリポイント
  auth.js                  # ログインAPI・JWT検証ミドルウェア
  memos.js                 # メモCRUD API
  db.js                    # Prismaクライアント（環境変数から接続URLを生成）
client/
  login.html / login.js    # ログインページ
  memo.html / memo.js      # API実行ページ（未認証ならログインへリダイレクト）
  style.css
.env.example
.gitignore
package.json
README.md
```

## 前提条件

- PowerShell 7.3 以上（`$PSVersionTable.PSVersion` で確認）
- Node.js 20.6 以上（`node -v`。`--env-file` オプションを使用）
- MySQL 8.x がローカルで起動しており、`mysql` コマンドにPATHが通っていること
- `curl.exe`（Windows 10 以降は標準搭載）

> PowerShell では `<` によるリダイレクトが使えないため、SQLは `mysql -e "source ..."` で実行します。

## セットアップ手順

プロジェクトのルートディレクトリで実行します。

### 1. 環境変数ファイルの作成

```powershell
Copy-Item .env.example .env
```

`.env` を開き、`DB_PASSWORD`（MySQLのパスワード）と `JWT_SECRET`（任意の長い文字列）を変更します。

| 変数 | 説明 | 既定値 |
|---|---|---|
| `DB_HOST` | DBホスト | `localhost` |
| `DB_PORT` | DBポート | `3306` |
| `DB_USER` | DBユーザ | `root` |
| `DB_PASSWORD` | DBパスワード | — |
| `DB_NAME` | データベース名 | `memo_db` |
| `PORT` | APサーバのポート | `3000` |
| `JWT_SECRET` | JWT署名用の秘密鍵 | — |

### 2. データベース・テーブル作成とテストデータ投入

```powershell
mysql -u root -p --default-character-set=utf8mb4 -e "source sql/01_create_database.sql"
mysql -u root -p --default-character-set=utf8mb4 -e "source sql/02_create_tables.sql"
mysql -u root -p --default-character-set=utf8mb4 -e "source sql/03_insert_test_data.sql"
```

テーブル定義:

- `users`: `Id`（連番・主キー）、`UserName`（16文字以内・一意）、`Password`（32文字以内・平文）
- `memos`: `Id`（連番・主キー）、`Content`（16文字以内）、`UserId`（`users.Id` への外部キー）

> JSONで `user_id` / `user_name` を返すため、`memos` に `UserId` カラムを追加しています。

テストユーザ:

| UserName | Password |
|---|---|
| alice | password123 |
| bob | password456 |

### 3. ユーザの追加（任意）

ユーザ登録ページはないため、SQLで直接登録します。

```powershell
mysql -u root -p --default-character-set=utf8mb4 memo_db -e "INSERT INTO users (UserName, Password) VALUES ('carol', 'password789');"
```

### 4. パッケージのインストール

```powershell
npm install
```

`postinstall` で `prisma generate` が自動実行され、Prismaクライアントが生成されます。スキーマを変更した場合は `npm run prisma:generate` を実行します。

## サーバの起動

前提: MySQLが起動しており、セットアップ手順 1〜4 が完了していること。

```powershell
npm start
```

`Server running: http://localhost:3000` と表示されれば起動完了です。停止は `Ctrl + C`。

## Webページでの動作確認

1. ブラウザで http://localhost:3000 を開く（ログインページへ遷移）
2. `alice` / `password123` でログイン → トークンがCookie（`token`、有効期限24時間）に保存され、API実行ページへ遷移
3. 各ボタンでAPIを実行し、結果欄でレスポンスを確認

未ログインで http://localhost:3000/memo.html を開くとログインページへリダイレクトされます。

## API仕様

| メソッド | パス | 説明 | 成功時 |
|---|---|---|---|
| POST | `/api/login` | ログイン（JWT発行） | 200 |
| GET | `/api/memos` | 一覧取得 | 200 |
| GET | `/api/memos/:id` | 1件取得 | 200 |
| POST | `/api/memos` | 作成（作成者はログインユーザ） | 201 |
| PUT | `/api/memos/:id` | 1件更新 | 200 |
| DELETE | `/api/memos/:id` | 1件削除 | 204 |

- `/api/memos` 配下は `Authorization: Bearer <JWT>` ヘッダーが必須（ない・不正・期限切れは 401）
- リクエストボディ: `{ "content": "1〜16文字" }`
- エラー: 400（入力不正）、401（未認証）、404（IDが存在しない）

レスポンスJSON:

```json
{ "id": 1, "user_id": 1, "user_name": "alice", "content": "牛乳を買う" }
```

## curlでAPIを叩く手順（PowerShell 7）

サーバを起動した状態で、別のPowerShellウィンドウで実行します。PowerShell 7 では `curl.exe` を明示して実行します。

### 0. ログインしてトークンを取得

```powershell
$base = "http://localhost:3000/api"
$body = '{"user_name":"alice","password":"password123"}'
$token = (curl.exe -s -X POST "$base/login" -H "Content-Type: application/json" -d $body | ConvertFrom-Json).token
$auth = "Authorization: Bearer $token"
$token
```

### 1. 一覧取得（Read）

```powershell
curl.exe -s "$base/memos" -H $auth
```

### 2. IDを指定して1件取得（Read）

```powershell
curl.exe -s "$base/memos/1" -H $auth
```

### 3. 作成（Create）

```powershell
curl.exe -s -X POST "$base/memos" -H $auth -H "Content-Type: application/json" -d '{"content":"new memo"}'
```

### 4. IDを指定して更新（Update）

```powershell
curl.exe -s -X PUT "$base/memos/1" -H $auth -H "Content-Type: application/json" -d '{"content":"updated memo"}'
```

### 5. IDを指定して削除（Delete）

```powershell
curl.exe -s -i -X DELETE "$base/memos/1" -H $auth
```

`HTTP/1.1 204 No Content` が返れば成功です。

### 認証エラーの確認

```powershell
curl.exe -s "$base/memos"
# {"error":"認証が必要です"}
```

> 日本語をcurlで送る場合、コンソールの文字コードによって文字化けすることがあります。確認には英数字の利用を推奨します（Webページからは日本語も問題なく送れます）。

## 注意事項

- 学習・ローカル動作確認用です。パスワードは要件どおり平文保存しています。
- Cookieの `token` はクライアントJSがAuthorizationヘッダーに設定するため `HttpOnly` を付けていません。
