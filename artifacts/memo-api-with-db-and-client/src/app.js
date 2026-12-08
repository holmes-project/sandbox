import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { memosRouter } from './routes/memos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const app = express();

app.use(cors()); // 別オリジンのクライアントからの呼び出しを許可
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'client'))); // 動作確認用Webページ

app.use('/api/memos', memosRouter);

// 未定義ルート
app.use((req, res) => res.status(404).json({ error: 'Not Found' }));

// エラーハンドラ（Express 5はasync関数の例外もここに届く）
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSONの形式が不正です' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'メモが見つかりません' }); // Prisma: 対象レコードなし
  }
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});
