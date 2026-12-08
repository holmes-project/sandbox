import { Router } from 'express';
import { prisma } from '../prisma/client.js';

export const memosRouter = Router();

const MAX_LENGTH = 16;

// IDの検証（1以上の整数）。不正ならnull
const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// contentの検証（必須・1〜16文字）。エラーメッセージ or null を返す
const validateContent = (content) => {
  if (typeof content !== 'string') return 'content は必須の文字列です';
  const length = [...content].length; // 絵文字等も1文字として数える
  if (length < 1 || length > MAX_LENGTH) return `content は1〜${MAX_LENGTH}文字で指定してください`;
  return null;
};

// IDパラメータを共通で検証
memosRouter.param('id', (req, res, next, value) => {
  const id = parseId(value);
  if (id === null) return res.status(400).json({ error: 'id は1以上の整数で指定してください' });
  req.memoId = id;
  next();
});

// 一覧取得
memosRouter.get('/', async (req, res) => {
  const memos = await prisma.memo.findMany({ orderBy: { id: 'asc' } });
  res.json(memos);
});

// 1件取得
memosRouter.get('/:id', async (req, res) => {
  const memo = await prisma.memo.findUnique({ where: { id: req.memoId } });
  if (!memo) return res.status(404).json({ error: 'メモが見つかりません' });
  res.json(memo);
});

// 作成
memosRouter.post('/', async (req, res) => {
  const { content } = req.body ?? {};
  const error = validateContent(content);
  if (error) return res.status(400).json({ error });
  const memo = await prisma.memo.create({ data: { content } });
  res.status(201).json(memo);
});

// 1件更新
memosRouter.put('/:id', async (req, res) => {
  const { content } = req.body ?? {};
  const error = validateContent(content);
  if (error) return res.status(400).json({ error });
  const memo = await prisma.memo.update({ where: { id: req.memoId }, data: { content } });
  res.json(memo);
});

// 1件削除
memosRouter.delete('/:id', async (req, res) => {
  await prisma.memo.delete({ where: { id: req.memoId } });
  res.status(204).end();
});
