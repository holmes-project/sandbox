-- テーブル作成
USE memo_db;

DROP TABLE IF EXISTS memos;

CREATE TABLE memos (
  Id      INT         NOT NULL AUTO_INCREMENT,
  Content VARCHAR(16) NOT NULL,
  PRIMARY KEY (Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
