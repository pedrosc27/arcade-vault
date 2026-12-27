"use server";

import { CONTACT_SEND_ERROR, validateContact, type ContactInput, type ContactResult } from "@/lib/contact";

const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

/** Emails a visitor's message to the team. Logs never include visitor data or the API key. */
export async function sendContactMessage(input: ContactInput): Promise<ContactResult> {
  // Anyone can call a Server Action directly, so the form's validation is not enough.
  const checked = validateContact(input);
  if (!checked.ok) return checked;
  const { name, email, message } = checked.data;

  const failure: ContactResult = { ok: false, error: CONTACT_SEND_ERROR };
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    console.error("[contact] Missing RESEND_API_KEY, CONTACT_FROM_EMAIL or CONTACT_TO_EMAIL");
    return failure;
  }

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_TO_EMAIL,
        reply_to: email,
        subject: `[Arcade Vault] Mensaje de ${name.replace(/\s+/g, " ")}`,
        text: `Nombre: ${name}\nCorreo: ${email}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return { ok: true };

    const body = await response.json().catch(() => null);
    console.error("[contact] Resend rejected the email:", response.status, body?.name ?? "unknown error");
  } catch (error) {
    // Only the name: the message could quote the request.
    console.error("[contact] Could not reach Resend:", error instanceof Error ? error.name : "unknown error");
  }
  return failure;
}
