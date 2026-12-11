const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('./db');

const { JWT_SECRET } = process.env;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const router = express.Router();

// POST /api/login : 認証に成功したらJWTを返し、Cookieにも保存する
router.post('/login', async (req, res) => {
  const { user_name, password } = req.body ?? {};
  const user = typeof user_name === 'string'
    && await prisma.user.findUnique({ where: { userName: user_name } });
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'ユーザ名またはパスワードが違います' });
  }
  const token = jwt.sign({ user_id: user.id, user_name: user.userName }, JWT_SECRET, { expiresIn: '24h' });
  // クライアントJSがAuthorizationヘッダーに載せるため httpOnly にはしない
  res.cookie('token', token, { maxAge: ONE_DAY_MS, sameSite: 'strict' });
  res.json({ token });
});

// Authorization: Bearer <JWT> を検証するミドルウェア
function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  try {
    if (scheme !== 'Bearer' || !token) throw new Error('no token');
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: '認証が必要です' });
  }
  next();
}

module.exports = { router, authenticate };
