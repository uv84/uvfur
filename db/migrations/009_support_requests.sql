CREATE TABLE IF NOT EXISTS support_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_type text NOT NULL CHECK (
    request_type IN (
      'purchased_registration',
      'commercial_appliance_support',
      'repair_request'
    )
  ),
  brand_name text NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  category_name text NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_requests_created_at_idx
  ON support_requests(created_at DESC);
