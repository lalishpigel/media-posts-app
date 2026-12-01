-- סכמת MySQL לפרויקט.
-- הדרך המומלצת להריץ:  cd server && npm run db:init   (יוצר גם את ה-DATABASE אם חסר)
-- הרצה ידנית (Workbench וכו'): צרו קודם DATABASE ובחרו אותו:
--   CREATE DATABASE my_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE my_app;

CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(50)  NOT NULL,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL,
  phone       VARCHAR(30)  NULL,
  street      VARCHAR(100) NULL,
  suite       VARCHAR(50)  NULL,
  city        VARCHAR(60)  NULL,
  zipcode     VARCHAR(20)  NULL,
  lat         VARCHAR(20)  NULL,
  lng         VARCHAR(20)  NULL,
  companyName VARCHAR(100) NULL,
  catchPhrase VARCHAR(255) NULL,
  bs          VARCHAR(255) NULL,
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- הסיסמה נשמרת כ-hash של bcrypt בלבד (לעולם לא כטקסט גלוי)
CREATE TABLE IF NOT EXISTS passwords (
  userId       INT UNSIGNED NOT NULL PRIMARY KEY,
  passwordHash VARCHAR(100) NOT NULL,
  CONSTRAINT fk_passwords_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS posts (
  id     INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  userId INT UNSIGNED NOT NULL,
  title  VARCHAR(255) NOT NULL,
  body   TEXT         NOT NULL,
  CONSTRAINT fk_posts_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- name / email נשמרים בתגובה עצמה (כמו בלקוח); userId קובע בעלות ויכול להיות NULL לתגובות ישנות
CREATE TABLE IF NOT EXISTS comments (
  id     INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  postId INT UNSIGNED NOT NULL,
  userId INT UNSIGNED NULL,
  name   VARCHAR(100) NOT NULL,
  email  VARCHAR(100) NOT NULL,
  body   TEXT         NOT NULL,
  CONSTRAINT fk_comments_post FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS todos (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  userId    INT UNSIGNED NOT NULL,
  title     VARCHAR(255) NOT NULL,
  completed TINYINT(1)   NOT NULL DEFAULT 0,
  CONSTRAINT fk_todos_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS albums (
  id     INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  userId INT UNSIGNED NOT NULL,
  title  VARCHAR(255) NOT NULL,
  CONSTRAINT fk_albums_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS photos (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  albumId      INT UNSIGNED NOT NULL,
  title        VARCHAR(255) NOT NULL,
  url          TEXT         NOT NULL,
  thumbnailUrl TEXT         NOT NULL,
  CONSTRAINT fk_photos_album FOREIGN KEY (albumId) REFERENCES albums(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
