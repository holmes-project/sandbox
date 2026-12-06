const express = require('express');
const prisma = require('../prisma');
const { validateContent, validateId } = require('../validators/memo');

const router = express.Router();

// Express 5 では async 関数内の例外は自動的にエラーハンドラへ渡される

/**
 * F2: メモ一覧取得（新しい順）
 * GET /api/memos
 */
router.get('/', async (req, res) => {
  const memos = await prisma.memo.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  res.status(200).json(memos);
});

/**
 * F1: メモ作成
 * POST /api/memos  { "content": "..." }
 */
router.post('/', async (req, res) => {
  const content = validateContent(req.body);
  const memo = await prisma.memo.create({ data: { content } });
  res.status(201).json(memo);
});

/**
 * F4: メモ更新
 * PUT /api/memos/:id  { "content": "..." }
 */
router.put('/:id', async (req, res) => {
  const id = validateId(req.params.id);
  const content = validateContent(req.body);
  // 存在しない場合は Prisma が P2025 を投げ、エラーハンドラで 404 になる
  const memo = await prisma.memo.update({ where: { id }, data: { content } });
  res.status(200).json(memo);
});

/**
 * F5: メモ削除（物理削除）
 * DELETE /api/memos/:id
 */
router.delete('/:id', async (req, res) => {
  const id = validateId(req.params.id);
  await prisma.memo.delete({ where: { id } });
  res.status(204).end();
});

module.exports = router;
