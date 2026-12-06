require('dotenv/config');

const app = require('./app');
const prisma = require('./prisma');

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Memo API server listening on http://localhost:${PORT}`);
});

// 終了時に DB 接続を閉じる
async function shutdown(signal) {
  console.log(`${signal} を受信しました。サーバを停止します...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
