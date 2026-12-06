const { PrismaClient } = require('@prisma/client');

// アプリ全体で 1 つの PrismaClient を共有する
const prisma = new PrismaClient();

module.exports = prisma;
