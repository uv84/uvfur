ALTER TABLE price_requests
  ADD COLUMN IF NOT EXISTS brand_name text NOT NULL DEFAULT '';
