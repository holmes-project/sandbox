const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'memos.json');

app.use(express.json());

// ローカルのJSONファイルからメモを読み込む
async function loadMemos() {
  const text = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(text);
}

// Read: メモ一覧取得
app.get('/memos', async (req, res, next) => {
  try {
    const memos = await loadMemos();
    res.status(200).json(memos);
  } catch (err) {
    next(err);
  }
});

// 未定義ルート
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// エラーハンドラ
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Memo API listening on http://localhost:${PORT}`);
});
