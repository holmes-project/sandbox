const express = require('express');
const prisma = require('./db');

const router = express.Router();
const include = { user: true };
const NOT_FOUND = { error: '指定したIDのメモが存在しません' };

const toJson = (m) => ({ id: m.id, user_id: m.userId, user_name: m.user.userName, content: m.content });

// :id の検証（1以上の整数）
router.param('id', (req, res, next, raw) => {
  req.memoId = Number(raw);
  if (Number.isInteger(req.memoId) && req.memoId > 0) return next();
  res.status(400).json({ error: 'IDは1以上の整数で指定してください' });
});

// content の検証（必須・1〜16文字）
function checkContent(req, res, next) {
  const c = req.body?.content;
  if (typeof c === 'string' && [...c].length >= 1 && [...c].length <= 16) return next();
  res.status(400).json({ error: 'contentは1〜16文字で指定してください' });
}

// 一覧取得
router.get('/', async (req, res) => {
  const memos = await prisma.memo.findMany({ include, orderBy: { id: 'asc' } });
  res.json(memos.map(toJson));
});

// 1件取得
router.get('/:id', async (req, res) => {
  const memo = await prisma.memo.findUnique({ where: { id: req.memoId }, include });
  memo ? res.json(toJson(memo)) : res.status(404).json(NOT_FOUND);
});

// 作成（作成者はトークンのユーザ）
router.post('/', checkContent, async (req, res) => {
  const memo = await prisma.memo.create({
    data: { content: req.body.content, userId: req.user.user_id },
    include,
  });
  res.status(201).json(toJson(memo));
});

// 更新（存在しないIDは P2025 → 404）
router.put('/:id', checkContent, async (req, res) => {
  const memo = await prisma.memo.update({ where: { id: req.memoId }, data: { content: req.body.content }, include });
  res.json(toJson(memo));
});

// 削除
router.delete('/:id', async (req, res) => {
  await prisma.memo.delete({ where: { id: req.memoId } });
  res.status(204).end();
});

module.exports = { router, NOT_FOUND };
