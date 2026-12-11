-- テーブル作成（再実行できるよう既存テーブルは削除）
USE memo_db;

DROP TABLE IF EXISTS memos;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  Id       INT         NOT NULL AUTO_INCREMENT,
  UserName VARCHAR(16) NOT NULL,
  Password VARCHAR(32) NOT NULL, -- 要件によりハッシュ化しない
  PRIMARY KEY (Id),
  UNIQUE KEY uq_users_username (UserName)
);

-- JSONの user_id / user_name を返すため、UserId（usersへの外部キー）を追加
CREATE TABLE memos (
  Id      INT         NOT NULL AUTO_INCREMENT,
  Content VARCHAR(16) NOT NULL,
  UserId  INT         NOT NULL,
  PRIMARY KEY (Id),
  CONSTRAINT fk_memos_user FOREIGN KEY (UserId) REFERENCES users (Id) ON DELETE CASCADE
);
