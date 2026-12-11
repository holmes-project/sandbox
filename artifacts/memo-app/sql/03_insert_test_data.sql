-- テスト用データ
USE memo_db;

INSERT INTO users (UserName, Password) VALUES
  ('alice', 'password123'),
  ('bob',   'password456');

INSERT INTO memos (Content, UserId) VALUES
  ('牛乳を買う',     1),
  ('会議資料を作る', 1),
  ('本を返却する',   2);
