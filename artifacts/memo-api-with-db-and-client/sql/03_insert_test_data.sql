-- テストデータ投入（再実行時は初期化してから投入）
USE memo_db;
SET NAMES utf8mb4;

TRUNCATE TABLE memos;

INSERT INTO memos (Content) VALUES
  ('牛乳を買う'),
  ('会議資料を作成'),
  ('Call Mr. Tanaka'),
  ('本を返却する'),
  ('1234567890123456');
