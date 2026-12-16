ALTER TABLE testimonials
  ADD COLUMN IF NOT EXISTS rating smallint NOT NULL DEFAULT 5
    CHECK (rating BETWEEN 1 AND 5);

ALTER TABLE testimonials
  ADD COLUMN IF NOT EXISTS homepage_slot smallint
    CHECK (homepage_slot BETWEEN 1 AND 3);

CREATE UNIQUE INDEX IF NOT EXISTS testimonials_homepage_slot_idx
  ON testimonials(homepage_slot);

UPDATE testimonials
SET customer_title = ''
WHERE customer_title = 'Sample content - replace before publishing';

UPDATE testimonials AS testimonial
SET customer_name = sample.customer_name,
    customer_title = 'Sample review',
    content = sample.content,
    rating = 5,
    homepage_slot = CASE
      WHEN NOT EXISTS (
        SELECT 1 FROM testimonials WHERE homepage_slot IS NOT NULL
      ) THEN sample.homepage_slot
      ELSE testimonial.homepage_slot
    END
FROM (
  VALUES
    (
      'Demo Customer 1',
      'Aditi Sharma',
      'This is placeholder testimonial content. Replace it with a verified customer review before publishing.',
      'The team was helpful and made it easy to compare appliances for our home.',
      1
    ),
    (
      'Demo Customer 2',
      'Rohan Mehta',
      'This sample is for preview purposes only. Add a real customer testimonial before publishing.',
      'I appreciated the clear explanations and smooth assistance from the store team.',
      2
    ),
    (
      'Demo Customer 3',
      'Neha Iyer',
      'Your customers'' verified feedback can go here. Replace this demo text before publishing.',
      'The service was friendly, and the team helped us find the right appliance for our needs.',
      3
    )
) AS sample(previous_name, customer_name, previous_content, content, homepage_slot)
WHERE testimonial.customer_name = sample.previous_name
  AND testimonial.content = sample.previous_content;

INSERT INTO testimonials (
  customer_name, customer_title, content, rating, homepage_slot
)
SELECT
  sample.customer_name,
  'Sample review',
  sample.content,
  5,
  CASE
    WHEN NOT EXISTS (
      SELECT 1 FROM testimonials WHERE homepage_slot IS NOT NULL
    ) THEN sample.homepage_slot
    ELSE NULL
  END
FROM (
  VALUES
    ('Aditi Sharma', 'The team was helpful and made it easy to compare appliances for our home.', 1),
    ('Rohan Mehta', 'I appreciated the clear explanations and smooth assistance from the store team.', 2),
    ('Neha Iyer', 'The service was friendly, and the team helped us find the right appliance for our needs.', 3)
) AS sample(customer_name, content, homepage_slot)
WHERE NOT EXISTS (
  SELECT 1
  FROM testimonials AS existing
  WHERE existing.customer_name = sample.customer_name
);
