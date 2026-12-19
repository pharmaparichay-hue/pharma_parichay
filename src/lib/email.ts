import "server-only";
import { BRAND } from "./brand";

export type EmailSendResult =
  | { ok: true; id: string }
  | { ok: false; error: string; domainRestricted?: boolean };

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Send a 6-digit login OTP via Resend REST API. */
export async function sendOtpEmail(to: string, code: string): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim() || `${BRAND.name} <onboarding@resend.dev>`;

  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured in .env.local." };
  }

  const safeCode = escapeHtml(code);
  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#f7faff;border-radius:16px;border:1px solid #dbe6f5;color:#0f2847;">
      <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0d3b7a;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(BRAND.name)}</p>
      <h1 style="margin:0 0 12px;font-size:22px;font-weight:800;">Your login verification code</h1>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#3b516e;">
        Enter this 6-digit one-time password to sign in to your store dashboard. It expires in <strong>10 minutes</strong>.
      </p>
      <div style="margin:0 0 20px;padding:16px;text-align:center;background:#ffffff;border:2px dashed #0d3b7a;border-radius:12px;">
        <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:800;letter-spacing:0.3em;color:#0d3b7a;">${safeCode}</span>
      </div>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">
        Never share this OTP with anyone. If you did not request this login, you can safely ignore this email.
      </p>
    </div>
  `.trim();

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `${code} is your ${BRAND.name} login OTP`,
        html,
        text: `Your ${BRAND.name} login OTP is ${code}. It expires in 10 minutes. Never share this code with anyone.`,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      const msg = data.message || `Email delivery failed (${res.status}).`;
      const restricted = res.status === 403 || /testing emails|verify a domain/i.test(msg);
      return { ok: false, error: msg, domainRestricted: restricted };
    }

    return { ok: true, id: data.id ?? "" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error while sending email.";
    return { ok: false, error: msg };
  }
}
