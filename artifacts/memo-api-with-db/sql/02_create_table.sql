-- テーブル作成
USE memo_db;

CREATE TABLE IF NOT EXISTS memos (
  id      INT         NOT NULL AUTO_INCREMENT COMMENT '連番の主キー (1から開始)',
  content VARCHAR(16) NOT NULL COMMENT 'メモ本文 (1〜16文字)',
  PRIMARY KEY (id)
) ENGINE=InnoDB
  AUTO_INCREMENT=1
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
