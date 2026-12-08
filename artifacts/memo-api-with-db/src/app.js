const express = require('express');
const cors = require('cors');
const memosRouter = require('./routes/memos');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors()); // ブラウザ等のクライアントから呼び出せるようにする
app.use(express.json());

app.use('/memos', memosRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
