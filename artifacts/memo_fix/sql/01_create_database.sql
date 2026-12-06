-- =========================================
-- 01. データベースとユーザーの作成
-- 実行例: mysql -u root -p < sql/01_create_database.sql
-- =========================================

CREATE DATABASE IF NOT EXISTS memo_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- アプリ用ユーザー（パスワードは必要に応じて変更し、.env も合わせて変更してください）
CREATE USER IF NOT EXISTS 'memo_user'@'localhost' IDENTIFIED BY 'memo_password';
GRANT ALL PRIVILEGES ON memo_db.* TO 'memo_user'@'localhost';
FLUSH PRIVILEGES;
