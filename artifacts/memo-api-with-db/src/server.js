require('dotenv').config(); // .env を読み込む (他のモジュールより先に実行する)

const PORT = Number(process.env.PORT) || 3000;

async function main() {
  // 環境変数の不足はここで例外となり、下の catch で表示される
  const app = require('./app');
  const prisma = require('./lib/prisma');

  await prisma.$connect(); // 起動時にDB接続を確認
  const server = app.listen(PORT, () => {
    console.log(`Memo API server listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('サーバの起動に失敗しました:', err.message);
  process.exit(1);
});