"use server";

import { neon, NeonDbError } from "@neondatabase/serverless";
import "@/lib/neon";
import { APPLIANCE_BRANDS } from "@/lib/brands";
import { HOME_CATEGORY_TILES } from "@/lib/home-categories";
import { SUPPORT_REQUEST_TYPES } from "@/lib/support";
import { notifyStoreOnWhatsApp } from "@/lib/whatsapp";

export type SupportRequestState = {
  error?: string;
  message?: string;
  whatsappNotificationError?: string;
  whatsappUrl?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createSupportRequest(
  _previousState: SupportRequestState,
  formData: FormData,
): Promise<SupportRequestState> {
  const requestType = formText(formData, "requestType");
  const brandName = formText(formData, "brandName");
  const selectedCategoryName = formText(formData, "categoryName");
  const customerName = formText(formData, "customerName");
  const phone = formText(formData, "phone");
  const email = formText(formData, "email").toLowerCase();
  const phoneDigits = phone.replace(/\D/g, "");

  if (!SUPPORT_REQUEST_TYPES.some((type) => type.value === requestType)) {
    return { error: "Choose a valid support request type." };
  }
  if (!APPLIANCE_BRANDS.some((brand) => brand.name === brandName)) {
    return { error: "Choose a brand from the list." };
  }
  const category = HOME_CATEGORY_TILES.find(
    (tile) => tile.label === selectedCategoryName,
  );
  if (!category) {
    return { error: "Choose a valid appliance category." };
  }
  if (customerName.length < 2 || customerName.length > 120) {
    return { error: "Enter your name (2 to 120 characters)." };
  }
  if (
    !PHONE_PATTERN.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    return { error: "Enter a valid phone number, including your country code." };
  }
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    return { error: "Enter a valid email address." };
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return {
      error: "Support requests are unavailable until the database is configured.",
    };
  }

  let inserted: Record<string, unknown>[];
  const categorySlug = "slug" in category ? category.slug : null;
  try {
    const sql = neon(databaseUrl);
    inserted = await sql`
      INSERT INTO support_requests (
        request_type, brand_name, category_id, category_name,
        customer_name, phone, email
      )
      VALUES (
        ${requestType},
        ${brandName},
        (SELECT id FROM categories WHERE slug = ${categorySlug} LIMIT 1),
        ${category.label},
        ${customerName},
        ${phone},
        NULLIF(${email}, '')
      )
      RETURNING id::text, category_name
    `;
  } catch (error) {
    if (error instanceof NeonDbError && error.code === "42P01") {
      return {
        error: "Support requests are not set up yet. Please contact us directly.",
      };
    }
    if (error instanceof NeonDbError && error.code === "42703") {
      return {
        error:
          "Support requests are not fully set up in the database. Please contact us directly.",
      };
    }
    throw error;
  }

  if (inserted.length === 0) {
    return {
      error: "That category is no longer available. Please refresh and try again.",
    };
  }

  const configuredNumber = process.env.WHATSAPP_BUSINESS_NUMBER?.trim() ?? "";
  const whatsappNumber = configuredNumber.replace(/\D/g, "");
  const hasValidWhatsAppNumber =
    /^\+?[1-9][\d\s().-]*$/.test(configuredNumber) &&
    whatsappNumber.length >= 8 &&
    whatsappNumber.length <= 15;
  const requestLabel =
    SUPPORT_REQUEST_TYPES.find((type) => type.value === requestType)?.label ??
    requestType;
  const savedCategoryName = String(inserted[0].category_name);
  const details = `${requestLabel} | Brand: ${brandName} | Category: ${savedCategoryName}`;
  const supportTemplateName =
    process.env.WHATSAPP_SUPPORT_NOTIFICATION_TEMPLATE_NAME?.trim() ?? "";
  const notificationResult =
    hasValidWhatsAppNumber && whatsappNumber && supportTemplateName
      ? await notifyStoreOnWhatsApp({
          details,
          email,
          fullName: customerName,
          phone,
          recipient: whatsappNumber,
          templateName: supportTemplateName,
        })
      : "not-configured";

  if (notificationResult === "sent") {
    return {
      message: "Your request is saved and our team has been notified on WhatsApp.",
    };
  }

  const whatsappUrl =
    hasValidWhatsAppNumber && whatsappNumber
      ? `https://wa.me/${whatsappNumber}?${new URLSearchParams({
          text: [
            "Hello, I submitted a support request:",
            `Request: ${requestLabel}`,
            `Brand: ${brandName}`,
            `Category: ${savedCategoryName}`,
            `Customer: ${customerName}`,
            `Phone: ${phone}`,
            ...(email ? [`Email: ${email}`] : []),
          ].join("\n"),
        }).toString()}`
      : undefined;

  return {
    message: "Your request has been saved.",
    whatsappNotificationError: whatsappUrl
      ? "We couldn't notify the team automatically. Send the request on WhatsApp to follow up."
      : "Automatic WhatsApp delivery and the WhatsApp contact number are not configured. Please contact our team directly.",
    whatsappUrl,
  };
}
