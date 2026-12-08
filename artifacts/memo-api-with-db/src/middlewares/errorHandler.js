// 未定義ルート
function notFoundHandler(req, res) {
  res.status(404).json({ error: `${req.method} ${req.originalUrl} は存在しません` });
}

// 共通エラーハンドラ (Express 5 は async ハンドラの例外もここに渡る)
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // 不正なJSONボディ
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSONの形式が不正です' });
  }

  console.error(err);
  res.status(500).json({ error: 'サーバ内部でエラーが発生しました' });
}

module.exports = { notFoundHandler, errorHandler };
