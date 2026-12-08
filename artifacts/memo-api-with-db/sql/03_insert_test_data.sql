-- テストデータ挿入 (再実行できるよう一度空にして連番を1に戻す)
USE memo_db;

TRUNCATE TABLE memos;

INSERT INTO memos (content) VALUES
  ('牛乳を買う'),
  ('会議資料を作成する'),
  ('Read a book'),
  ('ジムに行く'),
  ('1234567890123456');
