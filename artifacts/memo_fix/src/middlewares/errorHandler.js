const { Prisma } = require('@prisma/client');
const { ValidationError } = require('../validators/memo');

/**
 * 存在しないパスへのアクセス（404）
 */
function notFoundHandler(req, res) {
  res.status(404).json({ message: '指定されたパスは存在しません' });
}

/**
 * 共通エラーハンドラ
 * レスポンス形式: { "message": "エラー内容" }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // 入力チェックエラー
  if (err instanceof ValidationError) {
    return res.status(400).json({ message: err.message });
  }

  // リクエストボディの JSON が不正
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'リクエストボディの JSON が不正です' });
  }

  // 更新・削除の対象が存在しない
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
    return res.status(404).json({ message: '指定されたメモは存在しません' });
  }

  // 想定外のエラー
  console.error(err);
  return res.status(500).json({ message: 'サーバ内部でエラーが発生しました' });
}

module.exports = { notFoundHandler, errorHandler };
