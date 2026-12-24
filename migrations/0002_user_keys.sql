-- Kunci akses per pengguna: hanya hash yang disimpan dan terikat ke satu perangkat.
-- Tabel lama tidak pernah dipakai login (verifikasi hanya membaca ACCESS_KEY dari env),
-- jadi kunci mentah lama tidak bisa dimigrasikan dan perlu diterbitkan ulang.
DROP TABLE IF EXISTS access_keys;

CREATE TABLE access_keys (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  key_hash TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id),
  request_id TEXT REFERENCES access_requests(id),
  device_hash TEXT,
  bound_at TEXT,
  last_used_at TEXT,
  revoked_at TEXT,
  expires_at TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_access_keys_user ON access_keys(user_id);

-- Satu pengguna hanya boleh punya satu kunci aktif.
CREATE UNIQUE INDEX IF NOT EXISTS idx_access_keys_active_user
  ON access_keys(user_id) WHERE revoked_at IS NULL;

-- User internal untuk sesi kunci admin (ADMIN_KEY tidak disimpan di DB).
INSERT OR IGNORE INTO users (id, name, email, password_hash, role, is_active)
VALUES ('admin-system', 'Admin Trekin', 'admin@trekin.internal', NULL, 'admin', TRUE);

-- Pembatas laju pengajuan akses baru per IP.
CREATE TABLE IF NOT EXISTS access_request_attempts (
  ip TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL DEFAULT 0
);
