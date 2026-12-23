import { createHash } from "node:crypto";
import { isOpenAIAdsClickReference } from "../../shared/openai-ads-measurement.js";

const CONVERSIONS_API_URL = "https://bzr.openai.com/v1/events";
const STUDY_FORM_URL = "https://aquigolf.es/instalacion-simuladores-golf";
const CONVERSION_TIMEOUT_MS = 3000;

// Deliberately do not log the request/response body, IDs, secrets, URLs,
// contact details, receipt IDs, click reference, or exception messages.
function diagnostic(outcome, fields = {}) {
  const entry = JSON.stringify({ outcome, ...fields });
  if (outcome === "http_rejected" || outcome === "transport_error" || outcome === "configuration_missing") {
    console.error("OpenAI Ads study conversion", entry);
  } else {
    console.info("OpenAI Ads study conversion", entry);
  }
}

export async function reportStudyConversion({ consentGranted, clickReference, leadReceiptId }) {
  if (consentGranted !== true) {
    diagnostic("consent_not_granted");
    return;
  }
  const pixelId = process.env.OPENAI_ADS_PIXEL_ID;
  const apiKey = process.env.OPENAI_ADS_CONVERSIONS_API_KEY;
  if (!pixelId || !apiKey) {
    diagnostic("configuration_missing", { pixelConfigured: Boolean(pixelId), keyConfigured: Boolean(apiKey) });
    return;
  }
  if (typeof leadReceiptId !== "string" || !leadReceiptId) {
    diagnostic("receipt_missing");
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
  const hasClickReference = isOpenAIAdsClickReference(clickReference);
  if (hasClickReference) event.oppref = clickReference;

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
    // HTTP success is not a confirmation of attribution in Ads Manager.
    diagnostic(result.ok ? "http_ok" : "http_rejected", { status: result.status, hasClickReference });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    diagnostic("transport_error", { reason: timedOut ? "timeout" : "network", hasClickReference });
  }
}
