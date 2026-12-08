const express = require('express');
const prisma = require('../lib/prisma');
const { parseId, validateMemoBody } = require('../validators/memo');

const router = express.Router();

// Prisma の「対象レコードなし」エラーコード
const RECORD_NOT_FOUND = 'P2025';

const notFound = (res) => res.status(404).json({ error: 'メモが見つかりません' });
const invalidId = (res) =>
  res.status(400).json({ error: 'id は1以上の整数で指定してください' });

// 一覧取得: GET /memos
router.get('/', async (req, res) => {
  const memos = await prisma.memo.findMany({ orderBy: { id: 'asc' } });
  res.json(memos);
});

// 1件取得: GET /memos/:id
router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return invalidId(res);

  const memo = await prisma.memo.findUnique({ where: { id } });
  if (!memo) return notFound(res);

  res.json(memo);
});

// 作成: POST /memos
router.post('/', async (req, res) => {
  const errors = validateMemoBody(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const memo = await prisma.memo.create({ data: { content: req.body.content } });
  res.status(201).location(`/memos/${memo.id}`).json(memo);
});

// 更新: PUT /memos/:id
router.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return invalidId(res);

  const errors = validateMemoBody(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  try {
    const memo = await prisma.memo.update({
      where: { id },
      data: { content: req.body.content },
    });
    res.json(memo);
  } catch (err) {
    if (err.code === RECORD_NOT_FOUND) return notFound(res);
    throw err;
  }
});

// 削除: DELETE /memos/:id
router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return invalidId(res);

  try {
    await prisma.memo.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    if (err.code === RECORD_NOT_FOUND) return notFound(res);
    throw err;
  }
});

module.exports = router;
