import { useId } from 'react'
import { Link } from 'react-router-dom'
import { SMS_CONSENT_TEXT } from '../lib/smsConsent'

type SmsConsentFieldProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/**
 * Optional, unchecked-by-default SMS opt-in. Deliberately NOT `required`, and
 * separate from any Terms acceptance, so the form submits without it.
 */
export function SmsConsentField({
  checked,
  onChange,
  disabled,
}: SmsConsentFieldProps) {
  const id = useId()
  return (
    <div className="sms-consent">
      <input
        id={id}
        type="checkbox"
        name="smsConsent"
        className="sms-consent__box"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <label htmlFor={id} className="sms-consent__text">
        {SMS_CONSENT_TEXT}{' '}
        <span className="sms-consent__links">
          See our{' '}
          <Link to="/privacy-policy" target="_blank" rel="noopener">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link to="/terms-and-conditions#sms-terms" target="_blank" rel="noopener">
            Terms &amp; Conditions
          </Link>
          . Optional.
        </span>
      </label>
    </div>
  )
}
