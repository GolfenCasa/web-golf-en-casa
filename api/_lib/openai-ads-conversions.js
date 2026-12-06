import { createHash } from "node:crypto";
import { isOpenAIAdsClickReference } from "../../shared/openai-ads-measurement.js";

const CONVERSIONS_API_URL = "https://bzr.openai.com/v1/events";
const STUDY_FORM_URL = "https://aquigolf.es/instalacion-simuladores-golf";
const CONVERSION_TIMEOUT_MS = 3000;

export async function reportStudyConversion({ consentGranted, clickReference, leadReceiptId }) {
  const pixelId = process.env.OPENAI_ADS_PIXEL_ID;
  const apiKey = process.env.OPENAI_ADS_CONVERSIONS_API_KEY;
  if (!consentGranted || !pixelId || !apiKey || typeof leadReceiptId !== "string" || !leadReceiptId) {
    return;
  }

  // The receipt comes from the successful email delivery, never from form input.
  const eventId = createHash("sha256").update(`viability-lead:${leadReceiptId}`).digest("hex");
  const event = {
    id: eventId,
    type: "lead_created",
    timestamp_ms: Date.now(),
    action_source: "web",
    source_url: STUDY_FORM_URL,
    opt_out: true,
    data: { type: "customer_action" },
  };
  if (isOpenAIAdsClickReference(clickReference)) {
    event.oppref = clickReference;
  }

  const url = new URL(CONVERSIONS_API_URL);
  url.searchParams.set("pid", pixelId);
  try {
    const result = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(CONVERSION_TIMEOUT_MS),
      body: JSON.stringify({ events: [event] }),
    });
    if (!result.ok) {
      console.error("OpenAI Ads rejected the study conversion", result.status);
    }
  } catch (error) {
    console.error("OpenAI Ads study conversion could not be sent", error?.name);
  }
}
