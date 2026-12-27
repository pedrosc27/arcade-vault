export type ContactInput = { name: string; email: string; message: string };
export type ContactResult = { ok: true } | { ok: false; error: string };

export const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 };

/** Shown when the message is valid but could not be sent. */
export const CONTACT_SEND_ERROR = "NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO.";

const FIELDS = [
  { key: "name", label: "NOMBRE" },
  { key: "email", label: "CORREO ELECTRÓNICO" },
  { key: "message", label: "MENSAJE" },
] as const;

const EMAIL_FORMAT = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

/**
 * Trims and checks the contact data. The form and the Server Action share it, so
 * the input is untrusted: a field that is missing or not a string counts as empty.
 */
export function validateContact(
  input: unknown,
): { ok: true; data: ContactInput } | { ok: false; error: string } {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const data: ContactInput = {
    name: text(raw.name),
    email: text(raw.email),
    message: text(raw.message),
  };

  if (FIELDS.some(({ key }) => !data[key])) {
    return { ok: false, error: "COMPLETA TODOS LOS CAMPOS." };
  }
  // Lengths go before the format, so the regular expression only sees short text.
  for (const { key, label } of FIELDS) {
    if (data[key].length > CONTACT_LIMITS[key]) {
      return { ok: false, error: `${label}: MÁXIMO ${CONTACT_LIMITS[key]} CARACTERES.` };
    }
  }
  if (!EMAIL_FORMAT.test(data.email)) {
    return { ok: false, error: "EL CORREO NO ES VÁLIDO." };
  }
  return { ok: true, data };
}
