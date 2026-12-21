import { useEffect } from 'react'
import { LegalPage } from '../components/LegalPage'

export function TermsPage() {
  useEffect(() => {
    if (window.location.hash === '#sms-terms') {
      document.getElementById('sms-terms')?.scrollIntoView()
    }
  }, [])

  return (
    <LegalPage title="Terms & Conditions" updated="December 21, 2026">
      <p>
        These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to
        and use of the SonicRing website and related services (the
        &quot;Services&quot;). By accessing or using the Services, you agree to
        these Terms. If you do not agree, do not use the Services.
      </p>

      <h2>1. Who We Are</h2>
      <p>
        SonicRing provides software and related tools that help businesses
        automate marketing, communications, lead follow-up, and operational tasks
        using AI-powered employees and dashboards.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        You must be at least 18 years old and able to form a binding contract to
        use the Services. By using the Services, you represent that you meet
        these requirements and that the information you provide is accurate.
      </p>

      <h2>3. Accounts and Access</h2>
      <p>
        Some features may require an account or paid subscription. You are
        responsible for maintaining the confidentiality of your login
        credentials and for all activity under your account. Notify us promptly
        of any unauthorized use.
      </p>

      <h2>4. Opt-In Forms and Communications</h2>
      <p>
        By submitting your name and email through our opt-in forms, you consent
        to receive the requested materials and related communications about
        SonicRing. You may unsubscribe from marketing emails at any time using the
        link in those emails or by contacting us. Providing a phone number does
        not enroll you in text messages; see the SMS Terms below, which apply
        only if you separately opt in.
      </p>

      <h2 id="sms-terms">4A. SMS Terms (SonicRing SMS Messaging Program)</h2>
      <p>
        <strong>Program name:</strong> SonicRing SMS Messaging Program.
      </p>
      <p>
        <strong>Program description:</strong> Customers who explicitly opt in
        may receive SMS messages from SonicRing relating to service requests,
        waitlist and early-access updates, appointment confirmations, scheduling
        updates, account notices, customer support, and other purposes disclosed
        at the time of opt-in. You opt in by checking the separate, optional SMS
        consent box on our forms. Consent is optional, is not a condition of
        purchase, and is separate from your acceptance of these Terms.
      </p>
      <p>
        <strong>Double opt-in:</strong> after you check the box we send one text
        asking you to reply <strong>YES</strong> to confirm. We do not send you
        other messages under this program unless you reply YES. If you do not
        reply, you are not enrolled.
      </p>
      <ul>
        <li>Message frequency varies.</li>
        <li>Message and data rates may apply.</li>
        <li>
          Reply <strong>STOP</strong> at any time to unsubscribe. You may receive
          one final message confirming your opt-out.
        </li>
        <li>
          Reply <strong>HELP</strong> for assistance. For additional support,
          contact us at{' '}
          <a href="mailto:support@sonicring.com">support@sonicring.com</a>.
        </li>
        <li>
          Mobile carriers are not liable for delayed or undelivered messages.
        </li>
        <li>SMS consent is not a condition of purchase.</li>
        <li>
          See our <a href="/privacy-policy">Privacy Policy</a> for how we handle
          your phone number and opt-in information. We do not sell or share SMS
          opt-in data with third parties for marketing purposes.
        </li>
      </ul>

      <h2>5. Subscriptions, Pricing, and Payments</h2>
      <p>
        Paid plans, features, and pricing are described on our website and may
        change from time to time. Fees are due according to the plan you select.
        Unless otherwise stated, payments are non-refundable except where
        required by law.
      </p>

      <h2>6. Acceptable Use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the Services for unlawful, harmful, or abusive purposes</li>
        <li>
          Attempt to gain unauthorized access to systems, accounts, or data
        </li>
        <li>
          Interfere with or disrupt the Services, including through malware or
          excessive automated requests
        </li>
        <li>
          Misrepresent your identity or affiliation, or use the Services to spam
          or deceive others
        </li>
        <li>
          Reverse engineer, copy, or resell the Services except as expressly
          allowed
        </li>
      </ul>

      <h2>7. Intellectual Property</h2>
      <p>
        The Services, including software, branding, text, graphics, and other
        content, are owned by SonicRing or its licensors and are protected by
        intellectual property laws. You receive a limited, non-exclusive,
        non-transferable right to use the Services as permitted by these Terms.
        All brands shown on this site belong to their respective owners.
      </p>

      <h2>8. User Content</h2>
      <p>
        You retain ownership of content you submit to the Services. You grant us
        a worldwide, non-exclusive license to host, process, and display that
        content solely as needed to provide and improve the Services. You are
        responsible for ensuring you have the rights to submit such content.
      </p>

      <h2>9. Third-Party Services</h2>
      <p>
        The Services may integrate with or link to third-party platforms. We are
        not responsible for third-party products or policies. Your use of
        third-party services is subject to their terms.
      </p>

      <h2>10. Disclaimers</h2>
      <p>
        The Services are provided &quot;as is&quot; and &quot;as available.&quot;
        To the fullest extent permitted by law, we disclaim all warranties,
        express or implied, including merchantability, fitness for a particular
        purpose, and non-infringement. We do not guarantee uninterrupted,
        error-free, or completely secure operation, or that results will meet
        your expectations.
      </p>
      <p>
        This website is not a part of Facebook or Google and is not endorsed by
        or affiliated with Facebook or Google.
      </p>

      <h2>11. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by law, SonicRing and its affiliates
        will not be liable for any indirect, incidental, special, consequential,
        or punitive damages, or any loss of profits, data, goodwill, or business
        opportunities, arising from your use of the Services. Our total liability
        for any claim relating to the Services will not exceed the amounts you
        paid us for the Services in the 12 months before the claim.
      </p>

      <h2>12. Indemnification</h2>
      <p>
        You agree to indemnify and hold harmless SonicRing and its officers,
        employees, and agents from claims, damages, losses, and expenses
        (including reasonable attorneys&apos; fees) arising out of your use of
        the Services, your content, or your violation of these Terms.
      </p>

      <h2>13. Termination</h2>
      <p>
        We may suspend or terminate access to the Services if you violate these
        Terms or if we discontinue the Services. You may stop using the Services
        at any time. Provisions that by their nature should survive termination
        will survive.
      </p>

      <h2>14. Changes to These Terms</h2>
      <p>
        We may update these Terms from time to time. We will post the revised
        Terms on this page and update the &quot;Last updated&quot; date. Continued
        use of the Services after changes become effective constitutes acceptance
        of the updated Terms.
      </p>

      <h2>15. Governing Law</h2>
      <p>
        These Terms are governed by the laws applicable to SonicRing&apos;s
        principal place of business, without regard to conflict-of-law rules.
        Courts in that jurisdiction will have exclusive venue for disputes,
        except where prohibited by law.
      </p>

      <h2>16. Contact</h2>
      <p>
        Questions about these Terms &amp; Conditions can be sent to SonicRing
        through the contact methods provided on our website.
      </p>
    </LegalPage>
  )
}
