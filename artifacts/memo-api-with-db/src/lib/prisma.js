const { PrismaClient } = require('@prisma/client');

const REQUIRED_ENV = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];

/**
 * 環境変数から MySQL の接続URLを組み立てる。
 * ユーザー名・パスワードはURLエンコードするため、記号を含んでいてもよい。
 */
function buildDatabaseUrl() {
  const missing = REQUIRED_ENV.filter((key) => process.env[key] === undefined);
  if (missing.length > 0) {
    throw new Error(
      `環境変数 ${missing.join(', ')} が未設定です。.env.example を .env に複製して設定してください。`
    );
  }

  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  const user = encodeURIComponent(DB_USER);
  const password = encodeURIComponent(DB_PASSWORD);

  return `mysql://${user}:${password}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;
}

// アプリ全体で1つのインスタンスを共有する
const prisma = new PrismaClient({
  datasources: { db: { url: buildDatabaseUrl() } },
});

module.exports = prisma;