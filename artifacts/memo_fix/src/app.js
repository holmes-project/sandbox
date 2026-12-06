const express = require('express');
const cors = require('cors');
const memoRouter = require('./routes/memos');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// CORS: すべてのオリジン・メソッドを許可
app.use(cors());

// JSON ボディの解析
app.use(express.json());

// ルーティング
app.use('/api/memos', memoRouter);

// 404・エラーハンドラ（必ず最後に登録する）
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
