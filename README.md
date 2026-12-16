## Development

Install dependencies and run the local app:

```bash
npm install
npm run dev
```

## Neon Postgres catalog setup

1. Create a Neon project and copy its pooled or direct Postgres connection string.
2. Put it in `DATABASE_URL` in the root `.env.local` file. The file is already created locally and ignored by Git.
3. Set `NEXT_PUBLIC_SITE_URL` to the site's public origin (for example, `https://www.example.com`) so the generated sitemap uses the correct absolute URLs. On Vercel, `VERCEL_PROJECT_PRODUCTION_URL` or `VERCEL_URL` is used when this is unset.
4. Set `ADMIN_PASSWORD` to a unique password and `ADMIN_SESSION_SECRET` to a random secret of at least 32 characters in `.env.local`.
5. Set `WHATSAPP_BUSINESS_NUMBER` to the store's WhatsApp number in international format, including the country code (digits only, for example `919876543210`).
6. To send automatic better-price notifications, configure `WHATSAPP_CLOUD_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_NOTIFICATION_TEMPLATE_NAME`, `WHATSAPP_NOTIFICATION_TEMPLATE_LANGUAGE`, and `WHATSAPP_GRAPH_API_VERSION` in `.env.local`. Create and get approval for a WhatsApp message template named `better_price_request` with this body: `New better-price request for {{1}} from {{2}}. Phone: {{3}}. Email: {{4}}.` The parameters are product name, customer name, customer phone, and customer email.
7. To send automatic support-request notifications, also set `WHATSAPP_SUPPORT_NOTIFICATION_TEMPLATE_NAME` and create an approved template with this body: `New support request: {{1}} from {{2}}. Phone: {{3}}. Email: {{4}}.` The parameters are the request type, brand, and category combined; customer name; customer phone; and customer email. Both notification templates use `en_US` by default. `WHATSAPP_BUSINESS_NUMBER` is the recipient; it must be able to receive messages from the configured Cloud API sender and must be different from the sender number.
8. For a new database, open `db/schema.sql` in the Neon SQL Editor and run it. It creates the category/product, price-request, support-request, testimonial, kitchen and home-design gallery, and banner tables, seeds public appliance category labels, generic sample listings with dummy Bosch, Amazon, and Flipkart prices, and sample testimonials. Prices and testimonials are illustrative only; replace them with verified data before publishing. The sample listings are not Bosch products.
9. For an existing database, run `db/migrations/001_site_banner.sql` in the Neon SQL Editor to add only the banner table without rerunning catalog seed updates.
10. For an existing database, run `db/migrations/002_bosch_amazon_prices.sql` in the Neon SQL Editor. It remaps existing price values to the new Bosch/Amazon fields and sets dummy prices only on the seeded sample products.
11. For an existing database, run `db/migrations/003_flipkart_prices.sql` in the Neon SQL Editor to add Flipkart prices and seed illustrative values for sample products.
12. For an existing database, run `db/migrations/004_festive_offer.sql` in the Neon SQL Editor to add the festival name and festive-offer toggle to the banner.
13. For an existing database, run `db/migrations/005_category_price_requests.sql` in the Neon SQL Editor to add category and model-number fields to price requests.
14. For an existing database, run `db/migrations/006_price_request_brand_name.sql` in the Neon SQL Editor to add the brand-name field to price requests.
15. For an existing database, run `db/migrations/007_kitchen_gallery.sql` in the Neon SQL Editor to add the homepage kitchen gallery.
16. For an existing database, run `db/migrations/008_home_design_gallery.sql` in the Neon SQL Editor to add the homepage design gallery.
17. For an existing database, run `db/migrations/009_support_requests.sql` in the Neon SQL Editor to store registration, commercial appliance support, and repair requests.
18. For an existing database, run `db/migrations/010_testimonial_reviews.sql` in the Neon SQL Editor to enable review ratings and select up to three homepage testimonials.
19. Set `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_UPLOAD_PRESET` in `.env.local` to enable image uploads in the admin. The preset must allow unsigned uploads.
20. Restart the dev server and open `/products` to see the catalog or `/admin` to sign in and manage the catalog, homepage testimonials, kitchen and design galleries, and products-page banner. New customer reviews appear in the Testimonials admin view and must be selected there before showing on the homepage. Add, replace, or delete up to six photos in each of the “Kitchen with us” and “Design your home” admin galleries. Save a festival name and enable its festive-offer label in the Banner tab to show it above product prices.

The sitemap is generated at `/sitemap.xml` and includes public pages and active product detail pages. `/robots.txt` allows crawlers and links to the sitemap; public pages use canonical URLs based on `NEXT_PUBLIC_SITE_URL` (or the Vercel deployment URL).

When a customer submits a better-price request, their name, phone, email, and selected product are saved in `price_requests`. Registration, commercial appliance support, and repair requests are saved in `support_requests` and shown on the admin overview. If the respective WhatsApp Cloud API template settings are configured, the site sends the store a template notification automatically and keeps the customer in the popup. If automatic delivery is unavailable or fails, the form shows a manual WhatsApp link as a fallback.

Copy the variable names from `.env.example` if needed, but replace every placeholder and keep real tokens only in `.env.local`. Product, category, banner, kitchen gallery, and home-design gallery images are uploaded to Cloudinary and their public HTTPS image URLs are stored in Neon.
