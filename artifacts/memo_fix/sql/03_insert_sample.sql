-- =========================================
-- 03. サンプルデータの投入（3件）
-- 実行例: mysql -u root -p < sql/03_insert_sample.sql
-- ※ Prisma は日時を UTC で保存するため、ここでも UTC_TIMESTAMP を使う
-- =========================================

USE memo_db;

INSERT INTO memos (content, created_at, updated_at) VALUES
  ('牛乳を買う',           UTC_TIMESTAMP(3) - INTERVAL 2 DAY,  UTC_TIMESTAMP(3) - INTERVAL 2 DAY),
  ('会議資料を準備する',   UTC_TIMESTAMP(3) - INTERVAL 1 DAY,  UTC_TIMESTAMP(3) - INTERVAL 1 DAY),
  ('歯医者の予約 15時',    UTC_TIMESTAMP(3),                   UTC_TIMESTAMP(3));
