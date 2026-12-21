import { supabase } from './supabase'

/** Bump when the disclosure wording changes, so each record maps to its text. */
export const SMS_CONSENT_VERSION = '2026-12-21.2'

export const SMS_BUSINESS_NAME = 'SonicRing'
export const SMS_SUPPORT_EMAIL = 'support@bosslabai.com'

/**
 * The exact disclosure shown beside the checkbox. This string is also what is
 * stored with every consent record, so edit it here only.
 */
export const SMS_CONSENT_TEXT =
  `I agree to receive SMS text messages from ${SMS_BUSINESS_NAME} regarding my ` +
  'waitlist spot, early-access and launch updates, account and scheduling ' +
  'notices, and customer support. Message frequency varies. Message and data ' +
  'rates may apply. Reply STOP to opt out and HELP for assistance. Consent is ' +
  'not a condition of purchase. We will text you once to confirm; reply YES to ' +
  'complete your sign-up.'

export type SmsConsentInput = {
  contactId?: string | null
  name: string
  phone: string
  /** Stable identifier for the form, e.g. "waitlist-popup". */
  formId: string
}

/**
 * Records an explicit web-form opt-in (pending until the person replies YES). Call ONLY when the customer actively
 * checked the box; never call it for an unchecked box (no row = not opted in).
 * The server stamps the time and the caller's IP / user agent.
 */
export async function recordSmsConsent(
  input: SmsConsentInput,
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('sms_consent_events').insert({
    contact_id: input.contactId ?? null,
    customer_name: input.name,
    phone_raw: input.phone,
    phone_e164: input.phone,
    event_type: 'opt_in',
    consent_status: 'opted_in',
    consent_method: 'web_form_checkbox',
    consent_text: SMS_CONSENT_TEXT,
    consent_text_version: SMS_CONSENT_VERSION,
    source_url: window.location.href,
    form_id: input.formId,
  })
  if (error) return { error: error.message }

  // Double opt-in: ask the server to text "Reply YES to confirm". Until the
  // person replies YES they are NOT opted in. Failure here is non-fatal.
  const { error: confirmError } = await supabase.functions.invoke(
    'sms-send-confirmation',
    { body: { phone: input.phone } },
  )
  if (confirmError) console.error('SMS confirmation not sent', confirmError)
  return { error: null }
}
