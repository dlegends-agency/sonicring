// Shared helpers for SMS consent. Any future outbound-SMS sender MUST call
// canSendNonExemptSms() before texting a number.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (raw.trim().startsWith("+")) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  return `+${digits}`;
}

/** True only if the number has a web opt-in (or START) and no later STOP. */
export async function canSendNonExemptSms(
  supabase: SupabaseClient,
  phone: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("sms_phone_status")
    .select("can_send_non_exempt")
    .eq("phone_e164", normalizePhone(phone))
    .maybeSingle();
  if (error) throw error;
  return data?.can_send_non_exempt === true;
}
