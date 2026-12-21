// Double opt-in step 2: texts "Reply YES to confirm" to a number that just ticked
// the SMS checkbox. Called by the website forms right after the opt-in is saved.
//
//   supabase functions deploy sms-send-confirmation
//   supabase secrets set TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... \
//     TWILIO_MESSAGING_SERVICE_SID=MG...   # or TWILIO_FROM_NUMBER=+1...
//
// Abuse controls: it only texts numbers that have a pending web opt-in row, never
// a number that has opted out, at most 3 per 24h and 1 per 2 minutes per number.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { normalizePhone } from "../_shared/smsConsent.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });

const BODY =
  "SonicRing: Reply YES to confirm you want text messages about your waitlist spot, early-access updates and support. " +
  "Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help.";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const env = (k: string) => Deno.env.get(k) ?? "";
  const sid = env("TWILIO_ACCOUNT_SID"), token = env("TWILIO_AUTH_TOKEN");
  const svc = env("TWILIO_MESSAGING_SERVICE_SID"), fromNum = env("TWILIO_FROM_NUMBER");
  if (!sid || !token || (!svc && !fromNum) || !env("SUPABASE_URL") || !env("SUPABASE_SERVICE_ROLE_KEY")) {
    console.error("sms-send-confirmation: missing Twilio/Supabase env");
    return json({ error: "Not configured" }, 500);
  }

  let phone = "";
  try { phone = normalizePhone(String((await req.json()).phone ?? "")); } catch { /* ignore */ }
  if (!/^\+\d{8,15}$/.test(phone)) return json({ error: "Invalid phone" }, 400);

  const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false },
  });
  const { data: st } = await supabase
    .from("sms_phone_status")
    .select("pending_confirmation, last_confirmation_sent_at, confirmations_last_24h")
    .eq("phone_e164", phone)
    .maybeSingle();

  // Same answer for every non-sendable case so the endpoint can't be used to probe numbers.
  const ok = { ok: true };
  if (!st?.pending_confirmation) return json(ok);
  if (st.confirmations_last_24h >= 3) return json(ok);
  if (st.last_confirmation_sent_at && Date.now() - new Date(st.last_confirmation_sent_at).getTime() < 120_000) {
    return json(ok);
  }

  const form = new URLSearchParams({ To: phone, Body: BODY });
  if (svc) form.set("MessagingServiceSid", svc); else form.set("From", fromNum);
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + btoa(`${sid}:${token}`), "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("sms-send-confirmation: Twilio error", res.status, out?.code, out?.message);
    return json({ error: "Send failed" }, 502);
  }

  await supabase.from("sms_consent_events").insert({
    phone_e164: phone,
    phone_raw: phone,
    event_type: "confirmation_sent",
    consent_status: "unchanged",
    consent_method: "sms_confirmation_request",
    consent_text: BODY,
    form_id: "double-opt-in",
    twilio_message_sid: out?.sid ?? null,
    ip_address: "",
    user_agent: "sms-send-confirmation",
  });
  return json(ok);
});
