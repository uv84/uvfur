import "server-only";

export type WhatsAppNotificationResult = "sent" | "not-configured" | "failed";

export async function notifyStoreOnWhatsApp({
  details,
  email,
  fullName,
  phone,
  recipient,
  templateName: configuredTemplateName,
}: {
  details: string;
  email: string;
  fullName: string;
  phone: string;
  recipient: string;
  templateName?: string;
}): Promise<WhatsAppNotificationResult> {
  const accessToken = process.env.WHATSAPP_CLOUD_API_TOKEN?.trim() ?? "";
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";
  const templateName =
    configuredTemplateName?.trim() ??
    process.env.WHATSAPP_NOTIFICATION_TEMPLATE_NAME?.trim() ??
    "";
  const language =
    process.env.WHATSAPP_NOTIFICATION_TEMPLATE_LANGUAGE?.trim() || "en_US";
  const apiVersion =
    process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || "v23.0";
  const requiredValues = [accessToken, phoneNumberId, templateName];

  if (requiredValues.every((value) => !value)) {
    return "not-configured";
  }

  if (
    requiredValues.some((value) => !value) ||
    !/^\d+$/.test(phoneNumberId) ||
    !/^[a-z0-9_]+$/.test(templateName) ||
    !/^v\d+\.\d+$/.test(apiVersion)
  ) {
    console.error("WhatsApp Cloud API configuration is incomplete or invalid.");
    return "failed";
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: recipient,
          type: "template",
          template: {
            name: templateName,
            language: { code: language },
            components: [
              {
                type: "body",
                parameters: [details, fullName, phone, email || "Not provided"].map(
                  (text) => ({
                    type: "text",
                    text,
                  }),
                ),
              },
            ],
          },
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error(`WhatsApp Cloud API returned HTTP ${response.status}.`);
      return "failed";
    }

    return "sent";
  } catch (error) {
    if (!(error instanceof TypeError)) {
      throw error;
    }
    console.error("WhatsApp Cloud API request failed due to a network error.");
    return "failed";
  }
}
