-- 10 pengguna pertama dengan kunci akses masing-masing.
-- Hanya hash yang disimpan; nilai kunci asli diserahkan sekali ke pemilik
-- dan tidak boleh ditulis ke repo atau database.
INSERT OR IGNORE INTO users (id, name, email, password_hash, role, is_active)
VALUES
  ('first-user-01', 'Pengguna 1', 'pengguna1@trekin.internal', NULL, 'student', TRUE),
  ('first-user-02', 'Pengguna 2', 'pengguna2@trekin.internal', NULL, 'student', TRUE),
  ('first-user-03', 'Pengguna 3', 'pengguna3@trekin.internal', NULL, 'student', TRUE),
  ('first-user-04', 'Pengguna 4', 'pengguna4@trekin.internal', NULL, 'student', TRUE),
  ('first-user-05', 'Pengguna 5', 'pengguna5@trekin.internal', NULL, 'student', TRUE),
  ('first-user-06', 'Pengguna 6', 'pengguna6@trekin.internal', NULL, 'student', TRUE),
  ('first-user-07', 'Pengguna 7', 'pengguna7@trekin.internal', NULL, 'student', TRUE),
  ('first-user-08', 'Pengguna 8', 'pengguna8@trekin.internal', NULL, 'student', TRUE),
  ('first-user-09', 'Pengguna 9', 'pengguna9@trekin.internal', NULL, 'student', TRUE),
  ('first-user-10', 'Pengguna 10', 'pengguna10@trekin.internal', NULL, 'student', TRUE);

INSERT OR IGNORE INTO access_keys
  (id, key_hash, user_id, request_id, created_by)
VALUES
  ('first-key-01', '56393be568435bf5ba262e35943c66152e874cf631b5adcc0760c39d663f7e02', 'first-user-01', NULL, 'admin-system'),
  ('first-key-02', '2edb9f7c449b97e2de601115a2b9c1620bde69fec04116fd93dc78fb892eb55f', 'first-user-02', NULL, 'admin-system'),
  ('first-key-03', '5b27703f8d55300ce891495fde96c5c8fa3fc89a2f5fcc04ddc2e61fafff4397', 'first-user-03', NULL, 'admin-system'),
  ('first-key-04', 'e9a3b28e4c38ad927019f5add8cae887fb2c2ed56514e9865470f326b8297d17', 'first-user-04', NULL, 'admin-system'),
  ('first-key-05', '3bfd04456fccbb40dd3b627e179d8cd8b1321170aff069e7c8fa50963cd93942', 'first-user-05', NULL, 'admin-system'),
  ('first-key-06', '2210a37bb349e0dc94be38e69653c56b791efb852b9b77175842239cce81fc90', 'first-user-06', NULL, 'admin-system'),
  ('first-key-07', 'ec13769d87f0fd74883429819cb17df67bef73bb7a238624c8864674b6f85b4c', 'first-user-07', NULL, 'admin-system'),
  ('first-key-08', 'c2158dc99e37470b0e49ae06092e31d95a5ed1ca40c95e445d95ed7421b77254', 'first-user-08', NULL, 'admin-system'),
  ('first-key-09', 'ebad2839a8cca1a2b5c73a8d9fa09110007cef6c1efbc06f7d3bedefd7faa928', 'first-user-09', NULL, 'admin-system'),
  ('first-key-10', '042dc74cc646f35178e90aa58a92d3e8b805a6244dd3e8e249623e4bc8d11d60', 'first-user-10', NULL, 'admin-system');
