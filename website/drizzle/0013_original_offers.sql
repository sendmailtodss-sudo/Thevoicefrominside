CREATE TABLE IF NOT EXISTS original_offers (
  id TEXT PRIMARY KEY,
  artwork_id TEXT NOT NULL REFERENCES creative_works(id),
  user_id TEXT NOT NULL,
  request_key TEXT NOT NULL,
  terms_version TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor BETWEEN 100 AND 100000000),
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received','accepted','declined','withdrawn')),
  order_id TEXT UNIQUE REFERENCES original_orders(id),
  CHECK ((status='accepted')=(order_id IS NOT NULL)),
  UNIQUE (user_id, request_key)
);
CREATE INDEX IF NOT EXISTS original_offers_work ON original_offers(artwork_id, created_at);
CREATE INDEX IF NOT EXISTS original_offers_user ON original_offers(user_id, created_at);
