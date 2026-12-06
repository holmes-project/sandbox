# おさぼりサイコロ APIサーバ

Node.js と Express を使用した、ローカル実行用の簡易JSON APIサーバです。
データベースは使用せず、データをサーバ内の配列（メモリ）に保持します。

## 動作前提

- Node.js 18以上
- npm（Node.jsに付属）
- ローカルPCでの実行を想定

## セットアップ

1. このフォルダを任意の場所に配置します。
2. ターミナル（Windowsの場合はPowerShellなど）で、このフォルダへ移動します。
3. 依存パッケージをインストールします。

```bash
npm install
```

## サーバの起動

```bash
npm start
```

次のように表示されれば起動完了です。

```text
APIサーバを起動しました: http://localhost:3000
```

開発中にファイル変更で自動再起動したい場合は、次のコマンドを使用できます（Node.js 18以上）。

```bash
npm run dev
```

## API仕様

### ランダムデータ一覧取得

- Method: `GET`
- URL: `http://localhost:3000/api/items`
- 認証・認可: なし
- Response: JSON配列（ランダムに選ばれた3件）

レスポンス例:

```json
[
  {
    "score": "次の３つの単語を乱数で表示して.",
    "content": "コーヒーを飲む"
  },
  {
    "score": "次の３つの単語を乱数で表示して.",
    "content": "本を読む"
  },
  {
    "score": "次の３つの単語を乱数で表示して.",
    "content": "水を飲む"
  }
]
```

### ヘルスチェック

- Method: `GET`
- URL: `http://localhost:3000/api/health`

レスポンス例:

```json
{
  "status": "ok"
}
```

## クライアントからの呼び出し例

ブラウザ上のJavaScriptから呼び出す場合:

```javascript
fetch("http://localhost:3000/api/items")
  .then((response) => {
    if (!response.ok) {
      throw new Error("APIリクエストに失敗しました");
    }
    return response.json();
  })
  .then((data) => {
    console.log(data);
  })
  .catch((error) => {
    console.error(error);
  });
```

## データの変更方法

初期データは `server.js` の `localData` 配列に記載しています。
項目を追加・変更する場合は、この配列を編集してください。

`content` は文字列で、1〜16文字にしてください。
現在の実装では、データの追加・更新・削除APIは用意していません。

## 実装範囲・注意事項

- CRUDのうち、Read（取得）のみ実装しています。
- `/api/items` は毎回ランダムに3件を選択します。同じ項目が1回のレスポンス内で重複することはありません。
- データはメモリ上に保持されます。サーバを再起動すると、`server.js` に記載した初期データに戻ります。
- `.gitignore` により `node_modules/` と `.env` はGitの追跡対象外です。
