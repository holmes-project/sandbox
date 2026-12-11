const path = require('node:path');
const express = require('express');
const auth = require('./auth');
const memos = require('./memos');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'client')));
app.get('/', (req, res) => res.redirect('/login.html'));

app.use('/api', auth.router);
app.use('/api/memos', auth.authenticate, memos.router);

// エラーハンドラ（Express 5 は async の例外もここに来る）
app.use((err, req, res, next) => {
  if (err.code === 'P2025') return res.status(404).json(memos.NOT_FOUND);
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSONの形式が不正です' });
  console.error(err);
  res.status(500).json({ error: 'サーバエラーが発生しました' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running: http://localhost:${port}`));
