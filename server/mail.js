export const OWNER_EMAIL = 'ashhar.coder@gmail.com';
export const VISIT_EMAIL = 'razaashhar2002@gmail.com';

let warned = false;

export function visitsEnabled(env) {
  return /^(1|true|yes|on)$/i.test(String(env.SEND_EMAIL ?? env.send_email ?? '').trim());
}

function canSend(env) {
  return Boolean(env.RESEND_API_KEY || (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS));
}

export async function sendOwnerEmail(env, { subject, text, to = env.NOTIFY_EMAIL || OWNER_EMAIL, from }, request = fetch) {
  const sender = from || env.EMAIL_FROM || env.SMTP_USER;
  if (!canSend(env)) {
    if (!warned) {
      warned = true;
      console.warn('Portfolio email is not configured. Set RESEND_API_KEY or SMTP_HOST, SMTP_USER, and SMTP_PASS.');
    }
    return false;
  }
  if (env.RESEND_API_KEY) {
    const response = await request('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: sender || 'Portfolio <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
      }),
    });
    if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
    return true;
  }
  const { default: nodemailer } = await import('nodemailer');
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: String(env.SMTP_PORT || '') === '465',
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: sender,
    to,
    subject,
    text,
  });
  return true;
}
