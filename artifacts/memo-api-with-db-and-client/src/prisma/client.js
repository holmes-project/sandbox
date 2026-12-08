import { PrismaClient } from '@prisma/client';

// アプリ全体で共有するPrismaClient
export const prisma = new PrismaClient();
