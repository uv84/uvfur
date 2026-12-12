ALTER TABLE price_requests
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS model_number text NOT NULL DEFAULT '';

ALTER TABLE price_requests
  ALTER COLUMN email DROP NOT NULL;
