// Twilio inbound-SMS webhook: records STOP / START / HELP in the append-only
// sms_consent_events ledger, and completes double opt-in when the person replies YES.
//
// Setup:
//   supabase functions deploy twilio-sms-webhook --no-verify-jwt
//   supabase secrets set TWILIO_AUTH_TOKEN=... \
//     TWILIO_WEBHOOK_URL=https://<project>.supabase.co/functions/v1/twilio-sms-webhook
//   Twilio Console -> your number / Messaging Service -> "A message comes in"
//   -> Webhook (HTTP POST) -> the URL above.
//
// Every request is rejected unless it carries a valid X-Twilio-Signature.
// Duplicate deliveries (Twilio retries) are ignored via the unique MessageSid.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { normalizePhone } from "../_shared/smsConsent.ts";

const BUSINESS = "SonicRing";
const SUPPORT_EMAIL = "support@sonicring.com";

const STOP_WORDS = new Set(["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "REVOKE", "OPTOUT"]);
const START_WORDS = new Set(["START", "UNSTOP"]);
const CONFIRM_WORDS = new Set(["YES", "Y"]);
const HELP_WORDS = new Set(["HELP", "INFO"]);

const MSG_STOP =
  `${BUSINESS}: You have been unsubscribed and will receive no more messages. Reply START to resubscribe.`;
const MSG_CONFIRM =
  `${BUSINESS}: You're confirmed for text messages. Msg frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out.`;
const MSG_START =
  `${BUSINESS}: You are resubscribed. Msg frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out.`;
const MSG_HELP =
  `${BUSINESS}: For help email ${SUPPORT_EMAIL}. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out.`;

function twiml(message?: string) {
  const body = message
    ? `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${message.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</Message></Response>`
    : `<?xml version="1.0" encoding="UTF-8"?><Response/>`;
  return new Response(body, { status: 200, headers: { "Content-Type": "text/xml" } });
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Twilio signature: base64(HMAC-SHA1(authToken, url + sortedKey+value pairs)).
async function validTwilioSignature(
  authToken: string,
  url: string,
  params: URLSearchParams,
  signature: string,
) {
  const keys = [...new Set([...params.keys()])].sort();
  let data = url;
  for (const k of keys) for (const v of params.getAll(k)) data += k + v;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(authToken),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  const expected = btoa(String.fromCharCode(...new Uint8Array(mac)));
  return timingSafeEqual(expected, signature);
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!authToken || !supabaseUrl || !serviceKey) {
    console.error("twilio-sms-webhook: missing TWILIO_AUTH_TOKEN / Supabase env");
    return new Response("Server not configured", { status: 500 });
  }

  const params = new URLSearchParams(await req.text());
  const signature = req.headers.get("x-twilio-signature") ?? "";
  const publicUrl = Deno.env.get("TWILIO_WEBHOOK_URL") ?? req.url;
  if (!signature || !(await validTwilioSignature(authToken, publicUrl, params, signature))) {
    return new Response("Invalid signature", { status: 403 });
  }

  const from = normalizePhone(params.get("From") ?? "");
  const messageSid = params.get("MessageSid") ?? params.get("SmsMessageSid") ?? "";
  const keyword = (params.get("Body") ?? "").trim().toUpperCase().replace(/[^A-Z]/g, "");
  // Set when Twilio Advanced Opt-Out already handled the keyword and sends its
  // own auto-reply; we then log the event but stay silent to avoid a duplicate.
  const twilioHandled = !!params.get("OptOutType");
  const optOutType = (params.get("OptOutType") ?? "").toUpperCase();

  // Decide by the keyword first: Twilio reports YES as OptOutType=START, but
  // here YES is the double opt-in confirmation, not a resubscribe.
  let event: "opt_out" | "resubscribe" | "confirm" | "help" | null = null;
  if (CONFIRM_WORDS.has(keyword)) event = "confirm";
  else if (STOP_WORDS.has(keyword) || (optOutType === "STOP" && !START_WORDS.has(keyword))) event = "opt_out";
  else if (START_WORDS.has(keyword)) event = "resubscribe";
  else if (HELP_WORDS.has(keyword) || optOutType === "HELP") event = "help";

  if (!from || !event) return twiml(); // ordinary reply: nothing to record

  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  const { data: prior } = await supabase
    .from("sms_consent_events")
    .select("contact_id, customer_name")
    .eq("phone_e164", from)
    .eq("event_type", "opt_in")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: status } = await supabase
    .from("sms_phone_status")
    .select("has_opt_in, pending_confirmation, last_opt_out_at")
    .eq("phone_e164", from)
    .maybeSingle();

  // YES only confirms a pending web opt-in; anything else is an ordinary reply.
  if (event === "confirm" && !status?.pending_confirmation) return twiml();
  // START only lifts a STOP for a number that previously opted in via the form.
  if (event === "resubscribe" && (!status?.has_opt_in || !status?.last_opt_out_at)) return twiml();

  const methods = {
    opt_out: ["opted_out", "sms_keyword_stop"],
    confirm: ["opted_in", "sms_keyword_yes"],
    resubscribe: ["opted_in", "sms_keyword_start"],
    help: ["unchanged", "sms_keyword_help"],
  } as const;
  const [consent_status, consent_method] = methods[event];

  const { error } = await supabase.from("sms_consent_events").insert({
    contact_id: prior?.contact_id ?? null,
    customer_name: prior?.customer_name ?? "",
    phone_e164: from,
    phone_raw: params.get("From") ?? "",
    event_type: event,
    consent_status,
    consent_method,
    consent_text: (params.get("Body") ?? "").slice(0, 160),
    source_url: publicUrl,
    form_id: "twilio-inbound",
    twilio_message_sid: messageSid || null,
    ip_address: "", // not a browser request; keep the DB trigger from stamping the proxy IP
    user_agent: "Twilio inbound webhook",
  });

  // 23505 = this MessageSid was already processed (Twilio retry): success.
  if (error && error.code !== "23505") {
    console.error("twilio-sms-webhook: insert failed", error);
    return new Response("Failed to record event", { status: 500 }); // Twilio will retry
  }
  if (error?.code === "23505") return twiml();

  if (twilioHandled) return twiml();
  return twiml(
    event === "opt_out" ? MSG_STOP
      : event === "confirm" ? MSG_CONFIRM
      : event === "resubscribe" ? MSG_START
      : MSG_HELP,
  );
});
