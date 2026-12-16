"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { neon, NeonDbError } from "@neondatabase/serverless";
import "@/lib/neon";
import { GALLERY_IMAGE_LIMIT } from "@/lib/gallery";
import {
  clearAdminSession,
  createAdminSession,
  isAdminAuthenticated,
  isValidAdminPassword,
} from "@/lib/admin-auth";

export type ActionResult = {
  error?: string;
  message?: string;
};

const UUID_PATTERN = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const PRICE_PATTERN = /^\d{1,8}(\.\d{1,2})?$/;

function getDatabase() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("Add your Neon connection string to .env.local first.");
  }

  return neon(databaseUrl);
}

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug) {
    throw new Error("Enter a name that can be used to create a URL slug.");
  }

  return slug;
}

function validateImageUrl(value: string) {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid image URL.");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Image URLs must use HTTP or HTTPS.");
  }

  return url.toString();
}

function parseImageUrl(formData: FormData) {
  try {
    return { url: validateImageUrl(formText(formData, "imageUrl")) } as const;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Enter a valid image URL.",
    } as const;
  }
}

function optionalPrice(value: string, label: string) {
  if (!value) {
    return null;
  }

  if (!PRICE_PATTERN.test(value)) {
    throw new Error(`${label} must be a number with up to 8 digits and 2 decimals.`);
  }

  return value;
}

function friendlyDbError(error: unknown): ActionResult {
  if (error instanceof NeonDbError) {
    if (error.code === "23505") {
      return { error: "That name is already in use. Choose a different one." };
    }
    if (error.code === "23503") {
      return {
        error:
          "This item is still linked to other records. Delete its products or subcategories first.",
      };
    }
    if (error.code === "42P01") {
      return {
        error:
          "A required database table is missing. Run db/schema.sql for a new database or the relevant file in db/migrations for an existing one.",
      };
    }
  }

  throw error;
}

async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    throw new Error("Your admin session has expired. Sign in again.");
  }
}

export async function loginAdmin(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const password = formText(formData, "password");

  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    return {
      error:
        "Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in .env.local before signing in.",
    };
  }

  if (!isValidAdminPassword(password)) {
    return { error: "The admin password is incorrect." };
  }

  await createAdminSession();
  revalidatePath("/admin");
  return { message: "Signed in." };
}

export async function logoutAdmin() {
  await clearAdminSession();
  redirect("/admin");
}

export async function saveCategory(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = formText(formData, "id");
  const name = formText(formData, "name");
  const description = formText(formData, "description");
  const image = parseImageUrl(formData);
  const parentId = formText(formData, "parentId");

  if ("error" in image) {
    return { error: image.error };
  }

  const imageUrl = image.url;

  if (!name || name.length > 120) {
    return { error: "Category names must be between 1 and 120 characters." };
  }

  if (description.length > 2000) {
    return { error: "Category descriptions must be 2,000 characters or fewer." };
  }

  if (parentId && !UUID_PATTERN.test(parentId)) {
    return { error: "Choose an existing top-level category." };
  }

  if (id && parentId === id) {
    return { error: "A category cannot be its own parent." };
  }

  const sql = getDatabase();

  try {
    if (parentId) {
      const parents = await sql`
        SELECT id::text FROM categories
        WHERE id = ${parentId}::uuid AND parent_id IS NULL
        LIMIT 1
      `;

      if (parents.length === 0) {
        return { error: "Choose an existing top-level category." };
      }
    }

    const slug = slugify(name);

    if (id) {
      if (!UUID_PATTERN.test(id)) {
        return { error: "Invalid category." };
      }

      await sql`
        UPDATE categories
        SET name = ${name},
            slug = ${slug},
            description = ${description},
            image_url = ${imageUrl},
            parent_id = ${parentId || null}::uuid
        WHERE id = ${id}::uuid
      `;
    } else {
      await sql`
        INSERT INTO categories (name, slug, description, image_url, parent_id)
        VALUES (${name}, ${slug}, ${description}, ${imageUrl}, ${parentId || null}::uuid)
      `;
    }
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin");
  return { message: id ? "Category updated." : "Category added." };
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(categoryId)) {
    return { error: "Invalid category." };
  }

  const sql = getDatabase();

  try {
    await sql`DELETE FROM categories WHERE id = ${categoryId}::uuid`;
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin");
  return { message: "Category deleted." };
}

export async function saveProduct(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = formText(formData, "id");
  const name = formText(formData, "name");
  const description = formText(formData, "description");
  const image = parseImageUrl(formData);
  const categoryId = formText(formData, "categoryId");
  const amazonPrice = optionalPrice(formText(formData, "amazonPrice"), "Amazon price");
  const boschPrice = optionalPrice(formText(formData, "boschPrice"), "Bosch price");
  const flipkartPrice = optionalPrice(formText(formData, "flipkartPrice"), "Flipkart price");

  if ("error" in image) {
    return { error: image.error };
  }

  const imageUrl = image.url;

  if (!name || name.length > 160) {
    return { error: "Product names must be between 1 and 160 characters." };
  }

  if (description.length > 5000) {
    return { error: "Product descriptions must be 5,000 characters or fewer." };
  }

  if (!UUID_PATTERN.test(categoryId)) {
    return { error: "Choose a product category." };
  }

  if (id && !UUID_PATTERN.test(id)) {
    return { error: "Invalid product." };
  }

  const sql = getDatabase();

  try {
    const categories = await sql`
      SELECT id::text FROM categories WHERE id = ${categoryId}::uuid LIMIT 1
    `;

    if (categories.length === 0) {
      return { error: "Choose an existing category or subcategory." };
    }

    const slug = slugify(name);

    if (id) {
      await sql`
        UPDATE products
        SET category_id = ${categoryId}::uuid,
            name = ${name},
            slug = ${slug},
            description = ${description},
            amazon_price = ${amazonPrice}::numeric,
            bosch_price = ${boschPrice}::numeric,
            flipkart_price = ${flipkartPrice}::numeric,
            image_url = ${imageUrl}
        WHERE id = ${id}::uuid
      `;
    } else {
      await sql`
        INSERT INTO products (
          category_id, name, slug, description, amazon_price, bosch_price, flipkart_price, image_url
        )
        VALUES (
          ${categoryId}::uuid,
          ${name},
          ${slug},
          ${description},
          ${amazonPrice}::numeric,
          ${boschPrice}::numeric,
          ${flipkartPrice}::numeric,
          ${imageUrl}
        )
      `;
    }
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin");
  return { message: id ? "Product updated." : "Product added." };
}

export async function deleteProduct(productId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(productId)) {
    return { error: "Invalid product." };
  }

  const sql = getDatabase();

  try {
    await sql`DELETE FROM products WHERE id = ${productId}::uuid`;
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin");
  return { message: "Product deleted." };
}

export async function saveTestimonial(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = formText(formData, "id");
  const customerName = formText(formData, "customerName");
  const customerTitle = formText(formData, "customerTitle");
  const content = formText(formData, "content");
  const ratingText = formText(formData, "rating");
  const rating = Number(ratingText);

  if (!customerName || customerName.length > 120) {
    return { error: "Customer names must be between 1 and 120 characters." };
  }

  if (customerTitle.length > 120) {
    return { error: "Customer titles must be 120 characters or fewer." };
  }

  if (!content || content.length > 2000) {
    return { error: "Testimonials must be between 1 and 2,000 characters." };
  }

  if (!/^[1-5]$/.test(ratingText)) {
    return { error: "Choose a rating from 1 to 5 stars." };
  }

  if (id && !UUID_PATTERN.test(id)) {
    return { error: "Invalid testimonial." };
  }

  const sql = getDatabase();

  try {
    if (id) {
      await sql`
        UPDATE testimonials
        SET customer_name = ${customerName},
            customer_title = ${customerTitle},
            content = ${content},
            rating = ${rating}
        WHERE id = ${id}::uuid
      `;
    } else {
      await sql`
        INSERT INTO testimonials (customer_name, customer_title, content, rating)
        VALUES (${customerName}, ${customerTitle}, ${content}, ${rating})
      `;
    }
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: id ? "Testimonial updated." : "Testimonial added." };
}

export async function setTestimonialHomepageFeatured(
  testimonialId: string,
  featured: boolean,
): Promise<ActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(testimonialId) || typeof featured !== "boolean") {
    return { error: "Invalid testimonial." };
  }

  const sql = getDatabase();

  try {
    if (featured) {
      const updated = await sql`
        UPDATE testimonials AS testimonial
        SET homepage_slot = available.slot
        FROM (
          SELECT slots.slot
          FROM generate_series(1, 3) AS slots(slot)
          WHERE NOT EXISTS (
            SELECT 1
            FROM testimonials AS featured_testimonial
            WHERE featured_testimonial.homepage_slot = slots.slot
          )
          ORDER BY slots.slot
          LIMIT 1
        ) AS available
        WHERE testimonial.id = ${testimonialId}::uuid
          AND testimonial.homepage_slot IS NULL
        RETURNING testimonial.id::text
      `;

      if (updated.length === 0) {
        const existing = await sql`
          SELECT homepage_slot
          FROM testimonials
          WHERE id = ${testimonialId}::uuid
          LIMIT 1
        `;

        if (existing.length === 0) {
          return { error: "This testimonial no longer exists." };
        }
        if (existing[0].homepage_slot !== null) {
          return { message: "This testimonial is already featured." };
        }
        return { error: "Only three testimonials can be featured on the homepage." };
      }
    } else {
      const updated = await sql`
        UPDATE testimonials
        SET homepage_slot = NULL
        WHERE id = ${testimonialId}::uuid
        RETURNING id::text
      `;

      if (updated.length === 0) {
        return { error: "This testimonial no longer exists." };
      }
    }
  } catch (error) {
    if (error instanceof NeonDbError && error.code === "23505") {
      return { error: "Only three testimonials can be featured on the homepage." };
    }
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return {
    message: featured
      ? "Testimonial featured on the homepage."
      : "Testimonial removed from the homepage.",
  };
}

export async function deleteTestimonial(testimonialId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(testimonialId)) {
    return { error: "Invalid testimonial." };
  }

  const sql = getDatabase();

  try {
    await sql`DELETE FROM testimonials WHERE id = ${testimonialId}::uuid`;
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: "Testimonial deleted." };
}

export async function saveKitchenGalleryImage(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = formText(formData, "id");
  const image = parseImageUrl(formData);
  const altText = formText(formData, "altText");

  if ("error" in image) {
    return { error: image.error };
  }

  if (!altText || altText.length > 180) {
    return { error: "Photo descriptions must be between 1 and 180 characters." };
  }

  if (id && !UUID_PATTERN.test(id)) {
    return { error: "Invalid gallery image." };
  }

  const sql = getDatabase();

  try {
    if (id) {
      await sql`
        UPDATE kitchen_gallery_images
        SET image_url = ${image.url},
            alt_text = ${altText}
        WHERE id = ${id}::uuid
      `;
    } else {
      const [, insertedRows] = await sql.transaction([
        sql`SELECT pg_advisory_xact_lock(hashtext('home-gallery-images'), 1)`,
        sql`
          INSERT INTO kitchen_gallery_images (image_url, alt_text, sort_order)
          SELECT
            ${image.url},
            ${altText},
            COALESCE((SELECT MAX(sort_order) + 1 FROM kitchen_gallery_images), 0)
          WHERE (SELECT COUNT(*) FROM kitchen_gallery_images) < ${GALLERY_IMAGE_LIMIT}
          RETURNING id
        `,
      ]);

      if (insertedRows.length === 0) {
        return { error: "Kitchen with us can contain at most 6 photos. Delete a photo before adding another." };
      }
    }
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: id ? "Gallery image updated." : "Gallery image added." };
}

export async function deleteKitchenGalleryImage(imageId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(imageId)) {
    return { error: "Invalid gallery image." };
  }

  const sql = getDatabase();

  try {
    await sql`DELETE FROM kitchen_gallery_images WHERE id = ${imageId}::uuid`;
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: "Gallery image deleted." };
}

export async function saveDesignGalleryImage(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = formText(formData, "id");
  const image = parseImageUrl(formData);
  const altText = formText(formData, "altText");

  if ("error" in image) {
    return { error: image.error };
  }

  if (!altText || altText.length > 180) {
    return { error: "Photo descriptions must be between 1 and 180 characters." };
  }

  if (id && !UUID_PATTERN.test(id)) {
    return { error: "Invalid design gallery image." };
  }

  const sql = getDatabase();

  try {
    if (id) {
      await sql`
        UPDATE home_design_images
        SET image_url = ${image.url},
            alt_text = ${altText}
        WHERE id = ${id}::uuid
      `;
    } else {
      const [, insertedRows] = await sql.transaction([
        sql`SELECT pg_advisory_xact_lock(hashtext('home-gallery-images'), 2)`,
        sql`
          INSERT INTO home_design_images (image_url, alt_text, sort_order)
          SELECT
            ${image.url},
            ${altText},
            COALESCE((SELECT MAX(sort_order) + 1 FROM home_design_images), 0)
          WHERE (SELECT COUNT(*) FROM home_design_images) < ${GALLERY_IMAGE_LIMIT}
          RETURNING id
        `,
      ]);

      if (insertedRows.length === 0) {
        return { error: "Design your home can contain at most 6 photos. Delete a photo before adding another." };
      }
    }
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: id ? "Design image updated." : "Design image added." };
}

export async function deleteDesignGalleryImage(imageId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!UUID_PATTERN.test(imageId)) {
    return { error: "Invalid design gallery image." };
  }

  const sql = getDatabase();

  try {
    await sql`DELETE FROM home_design_images WHERE id = ${imageId}::uuid`;
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: "Design image deleted." };
}

export async function saveBanner(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const image = parseImageUrl(formData);
  if ("error" in image) {
    return { error: image.error };
  }

  const festivalName = formText(formData, "festivalName");
  const isFestiveOffer = formData.get("isFestiveOffer") === "on";

  if (festivalName.length > 80) {
    return { error: "Festival names must be 80 characters or fewer." };
  }

  if (isFestiveOffer && !festivalName) {
    return { error: "Enter a festival name before enabling the festive offer label." };
  }

  const sql = getDatabase();

  try {
    await sql`
      INSERT INTO site_banner (
        id, image_url, is_active, festival_name, is_festive_offer
      )
      VALUES (1, ${image.url}, false, ${festivalName}, ${isFestiveOffer})
      ON CONFLICT (id) DO UPDATE
      SET image_url = EXCLUDED.image_url,
          festival_name = EXCLUDED.festival_name,
          is_festive_offer = EXCLUDED.is_festive_offer,
          updated_at = now()
    `;
  } catch (error) {
    return friendlyDbError(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/admin");
  return { message: "Banner and festive offer settings saved." };
}

export async function toggleBanner(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const image = parseImageUrl(formData);
  if ("error" in image) {
    return { error: image.error };
  }

  const sql = getDatabase();

  try {
    const rows = await sql`
      INSERT INTO site_banner (id, image_url, is_active)
      VALUES (1, ${image.url}, true)
      ON CONFLICT (id) DO UPDATE
      SET image_url = EXCLUDED.image_url,
          is_active = NOT site_banner.is_active,
          updated_at = now()
      RETURNING is_active
    `;

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin");
    return {
      message: rows[0].is_active ? "Banner activated." : "Banner deactivated.",
    };
  } catch (error) {
    return friendlyDbError(error);
  }
}
