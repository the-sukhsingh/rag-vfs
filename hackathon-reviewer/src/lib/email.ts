/**
 * Sending email through Resend's HTTP API. Without RESEND_API_KEY nothing is
 * sent: email verification is then switched off (see `verificationRequired`),
 * so a deployment with no mail provider keeps working.
 */

export function mailConfigured(): boolean {
  return !!(process.env.RESEND_API_KEY || '').trim();
}

/** Whether people must verify their email before joining, submitting or voting. */
export function verificationRequired(): boolean {
  if (process.env.OI_REQUIRE_EMAIL_VERIFICATION === '0') return false;
  return mailConfigured();
}

export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = (process.env.RESEND_API_KEY || '').trim();
  if (!key) {
    if (process.env.NODE_ENV !== 'production') console.info(`[email] (not sent, no RESEND_API_KEY) to ${to}: ${subject}\n${text}`);
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: (process.env.EMAIL_FROM || 'Hackathon Reviewer <onboarding@resend.dev>').trim(),
        to: [to],
        subject,
        text,
      }),
    });
    if (!res.ok) console.warn('[email] Resend rejected the message:', res.status, (await res.text()).slice(0, 200));
    return res.ok;
  } catch (err) {
    console.warn('[email] could not reach Resend:', (err as Error).message);
    return false;
  }
}
