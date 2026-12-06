# memo-api-simple

メモデータをJSONで返す簡易APIサーバです（Node.js + Express）。
データはDBを使わず、ローカルの `data/memos.json` に保持しています。

## 前提条件

| 項目 | 内容 |
|---|---|
| Node.js | v18 以上（LTS 推奨）。`node -v` で確認 |
| npm | Node.js に同梱。`npm -v` で確認 |
| ネットワーク | `npm install` で Express をダウンロードするため、npm レジストリへ接続できること |
| ポート | 3000 番が空いていること（変更方法は後述） |

Node.js が未インストールの場合は https://nodejs.org/ から LTS 版をインストールしてください。

## ディレクトリ構成

```
memo-api-simple/
├── package.json
├── server.js
├── README.md
└── data/
    └── memos.json
```

## 起動手順

1. プロジェクトのフォルダへ移動する

   ```bash
   cd memo-api-simple
   ```

2. 依存パッケージをインストールする

   ```bash
   npm install
   ```

3. サーバを起動する

   ```bash
   npm start
   ```

   次のように表示されれば起動完了です。

   ```
   Memo API listening on http://localhost:3000
   ```

4. 動作を確認する（別のターミナルで実行）

   ```bash
   curl http://localhost:3000/memos
   ```

   ブラウザで http://localhost:3000/memos を開いても確認できます。

停止するときは、サーバを起動したターミナルで `Ctrl + C` を押します。

## API

| メソッド | パス | 内容 | レスポンス |
|---|---|---|---|
| GET | `/memos` | メモ一覧を取得 | 200: メモの配列 |

レスポンス例:

```json
[
  { "id": 1, "content": "牛乳を買う" },
  { "id": 2, "content": "会議資料を作成する" },
  { "id": 3, "content": "Read the docs" }
]
```

### データのスキーマ

| フィールド | 型 | 説明 |
|---|---|---|
| id | number | 1 から始まる連番 |
| content | string | 必須、1〜16文字 |

### エラーレスポンス

| ステータス | 条件 | 内容 |
|---|---|---|
| 404 | 存在しないパス | `{ "error": "Not Found" }` |
| 500 | データ読み込み失敗など | `{ "error": "Internal Server Error" }` |

## 補足

- メモデータを変更するには `data/memos.json` を編集してください。リクエストのたびに読み込むため、再起動は不要です。
- ポートを変更する場合は環境変数 `PORT` を指定します。

  ```bash
  # PowerShell
  $env:PORT=8080; npm start

  # コマンドプロンプト
  set PORT=8080 && npm start

  # macOS / Linux
  PORT=8080 npm start
  ```

- 認証・認可はありません。ローカル環境での利用を想定しています。
