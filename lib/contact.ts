/**
 * Contact validation for the booking form.
 *
 * Guests give either a Philippine mobile number or an email address — the same
 * two things the field is labelled for. Both the client form and the server
 * action import this, so the rules cannot drift apart.
 */

export type ContactResult =
  | { ok: true; kind: "mobile" | "email"; value: string }
  | { ok: false; error: string };

export const CONTACT_ERROR =
  "Enter a mobile number like 0915 498 4349, or an email address.";

// Deliberately not RFC 5322: it rejects the mistakes people actually make
// (missing @, missing domain, stray spaces) without refusing valid addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// PH mobile, written any of the usual ways: 09xxxxxxxxx, +639xxxxxxxxx,
// 639xxxxxxxxx or 9xxxxxxxxx, with spaces, dashes, dots or brackets.
const MOBILE = /^(?:\+?63|0)?(9\d{9})$/;

/** "09154984349" -> "0915 498 4349" */
function formatMobile(local: string): string {
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

export function parseContact(raw: string): ContactResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: CONTACT_ERROR };

  if (trimmed.includes("@")) {
    const email = trimmed.toLowerCase();
    return EMAIL.test(email)
      ? { ok: true, kind: "email", value: email }
      : { ok: false, error: CONTACT_ERROR };
  }

  const digits = trimmed.replace(/[\s\-().]/g, "");
  const match = digits.match(MOBILE);
  if (!match) return { ok: false, error: CONTACT_ERROR };

  return { ok: true, kind: "mobile", value: formatMobile(`0${match[1]}`) };
}

/** True when the value is usable; used for live form feedback. */
export function isValidContact(raw: string): boolean {
  return parseContact(raw).ok;
}
