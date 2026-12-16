"use server";

import { neon, NeonDbError } from "@neondatabase/serverless";
import { APPLIANCE_BRANDS } from "@/lib/brands";
import "@/lib/neon";
import { notifyStoreOnWhatsApp } from "@/lib/whatsapp";

export type PriceRequestState = {
  error?: string;
  message?: string;
  whatsappNotificationError?: string;
  whatsappUrl?: string;
};

const UUID_PATTERN = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createPriceRequest(
  _previousState: PriceRequestState,
  formData: FormData,
): Promise<PriceRequestState> {
  const productId = formText(formData, "productId");
  const categoryId = formText(formData, "categoryId");
  const categoryName = formText(formData, "categoryName");
  const brandName = formText(formData, "brandName");
  const modelNumber = formText(formData, "modelNumber");
  const fullName = formText(formData, "fullName");
  const phone = formText(formData, "phone");
  const email = formText(formData, "email").toLowerCase();
  const phoneDigits = phone.replace(/\D/g, "");

  const targetCount = [productId, categoryId, categoryName].filter(Boolean).length;
  const isCategoryRequest = Boolean(categoryId || categoryName);
  if (
    targetCount !== 1 ||
    (productId && !UUID_PATTERN.test(productId)) ||
    (categoryId && !UUID_PATTERN.test(categoryId)) ||
    categoryName.length > 120
  ) {
    return { error: "Please choose a valid appliance and try again." };
  }
  if (
    isCategoryRequest &&
    !APPLIANCE_BRANDS.some((brand) => brand.name === brandName)
  ) {
    return { error: "Choose a brand from the list." };
  }
  if (brandName.length > 80) {
    return { error: "Brand name must be 80 characters or fewer." };
  }
  if (modelNumber.length > 80) {
    return { error: "Model number must be 80 characters or fewer." };
  }
  if (fullName.length < 2 || fullName.length > 120) {
    return { error: "Enter your name (2 to 120 characters)." };
  }
  if (!PHONE_PATTERN.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    return { error: "Enter a valid phone number, including your country code." };
  }
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    return { error: "Enter a valid email address." };
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return { error: "Price requests are unavailable until the database is configured." };
  }

  let inserted: Record<string, unknown>[];
  try {
    const sql = neon(databaseUrl);
    inserted = categoryId
      ? await sql`
          INSERT INTO price_requests (
            category_id, product_name, brand_name, model_number, full_name, phone, email
          )
          SELECT id, name, ${brandName}, ${modelNumber}, ${fullName}, ${phone}, NULLIF(${email}, '')
          FROM categories
          WHERE id = ${categoryId}::uuid
          RETURNING product_name
        `
      : categoryName
        ? await sql`
            INSERT INTO price_requests (
              category_id, product_name, brand_name, model_number, full_name, phone, email
            )
            VALUES (
              NULL, ${categoryName}, ${brandName}, ${modelNumber}, ${fullName}, ${phone}, NULLIF(${email}, '')
            )
            RETURNING product_name
          `
        : await sql`
          INSERT INTO price_requests (
            product_id, product_name, brand_name, model_number, full_name, phone, email
          )
          SELECT id, name, '', ${modelNumber}, ${fullName}, ${phone}, NULLIF(${email}, '')
          FROM products
          WHERE id = ${productId}::uuid AND is_active = true
          RETURNING product_name
        `;
  } catch (error) {
    if (error instanceof NeonDbError && error.code === "42P01") {
      return { error: "Price requests are not set up yet. Please contact us directly." };
    }
    if (error instanceof NeonDbError && error.code === "42703") {
      return {
        error: "Price requests are not fully set up in the database. Please contact us directly.",
      };
    }
    throw error;
  }

  if (inserted.length === 0) {
    return { error: "This product is no longer available. Please refresh and try again." };
  }

  const configuredNumber = process.env.WHATSAPP_BUSINESS_NUMBER?.trim() ?? "";
  const whatsappNumber = configuredNumber.replace(/\D/g, "");
  const hasValidWhatsAppNumber =
    /^\+?[1-9][\d\s().-]*$/.test(configuredNumber) &&
    whatsappNumber.length >= 8 &&
    whatsappNumber.length <= 15;

  if (!hasValidWhatsAppNumber || !whatsappNumber) {
    return {
      message:
        "Your request is saved, but WhatsApp contact is not configured. Please contact our team directly.",
    };
  }

  const message = [
    "Hello, I would like a better price for:",
    `Product: ${String(inserted[0].product_name)}`,
    ...(brandName ? [`Brand: ${brandName}`] : []),
    ...(modelNumber ? [`Model No.: ${modelNumber}`] : []),
    `Name: ${fullName}`,
    `Phone: ${phone}`,
    ...(email ? [`Email: ${email}`] : []),
  ].join("\n");
  const query = new URLSearchParams({ text: message });
  const whatsappUrl = `https://wa.me/${whatsappNumber}?${query.toString()}`;
  const notificationResult = await notifyStoreOnWhatsApp({
    details: [
      String(inserted[0].product_name),
      ...(brandName ? [`Brand: ${brandName}`] : []),
      ...(modelNumber ? [`Model No.: ${modelNumber}`] : []),
    ].join(" | "),
    email,
    fullName,
    phone,
    recipient: whatsappNumber,
  });

  if (notificationResult === "failed") {
    return {
      message: "Your request is saved. You can still send it to our team on WhatsApp.",
      whatsappNotificationError:
        "We couldn't send the automatic WhatsApp notification. Please continue to WhatsApp to send your request manually.",
      whatsappUrl,
    };
  }

  if (notificationResult === "sent") {
    return {
      message:
        "Your request is saved. We notified our team on WhatsApp automatically.",
    };
  }

  return {
    message: "Your request is saved. Automatic WhatsApp delivery is not configured.",
    whatsappNotificationError:
      "Continue to WhatsApp to send your request manually.",
    whatsappUrl,
  };
}
