"use server";

import { revalidatePath } from "next/cache";
import { neon, NeonDbError } from "@neondatabase/serverless";
import "@/lib/neon";

export type ReviewSubmissionState = {
  error?: string;
  message?: string;
};

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitReview(
  _previousState: ReviewSubmissionState,
  formData: FormData,
): Promise<ReviewSubmissionState> {
  const customerName = formText(formData, "customerName");
  const content = formText(formData, "content");
  const ratingText = formText(formData, "rating");
  const rating = Number(ratingText);

  if (customerName.length < 2 || customerName.length > 120) {
    return { error: "Enter your name (2 to 120 characters)." };
  }
  if (content.length < 10 || content.length > 2000) {
    return { error: "Reviews must be between 10 and 2,000 characters." };
  }
  if (!/^[1-5]$/.test(ratingText)) {
    return { error: "Choose a rating from 1 to 5 stars." };
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return { error: "Reviews are unavailable until the database is configured." };
  }

  try {
    const sql = neon(databaseUrl);
    await sql`
      INSERT INTO testimonials (
        customer_name, customer_title, content, rating
      )
      VALUES (${customerName}, '', ${content}, ${rating})
    `;
  } catch (error) {
    if (error instanceof NeonDbError && error.code === "42P01") {
      return {
        error: "Reviews are not set up yet. Please contact us directly.",
      };
    }
    if (error instanceof NeonDbError && error.code === "42703") {
      return {
        error:
          "Reviews are not fully set up. Please contact us directly while we finish setup.",
      };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return {
    message:
      "Thank you for sharing your experience. Our team will review it for the homepage.",
  };
}
