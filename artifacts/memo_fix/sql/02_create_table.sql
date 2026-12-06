-- =========================================
-- 02. テーブルの作成
-- 実行例: mysql -u root -p < sql/02_create_table.sql
-- =========================================

USE memo_db;

CREATE TABLE IF NOT EXISTS memos (
  id         INT          NOT NULL AUTO_INCREMENT COMMENT 'ID',
  content    VARCHAR(16)  NOT NULL COMMENT '本文（16文字まで）',
  created_at DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '作成日時（UTC）',
  updated_at DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3) COMMENT '更新日時（UTC）',
  PRIMARY KEY (id),
  INDEX idx_memos_created_at (created_at)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'メモ';
