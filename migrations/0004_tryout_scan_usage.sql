-- Batas kuota scan gambar hasil tryout (maksimal 3 scan per hari WIB per pengguna).
CREATE TABLE IF NOT EXISTS tryout_scan_usage (
  session_key TEXT NOT NULL,
  scan_date TEXT NOT NULL, -- format YYYY-MM-DD (Asia/Jakarta / WIB)
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (session_key, scan_date)
);

CREATE INDEX IF NOT EXISTS idx_tryout_scan_usage_date
  ON tryout_scan_usage(scan_date);
