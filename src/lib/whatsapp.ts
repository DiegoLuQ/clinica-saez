const rawNumber = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "56972401305"
).replace(/\D/g, "");

export const WHATSAPP_NUMBER = rawNumber || "56972401305";

/** Formato legible: +56 9 7240 1305 */
export const WHATSAPP_DISPLAY =
  WHATSAPP_NUMBER.length === 11 && WHATSAPP_NUMBER.startsWith("569")
    ? `+56 9 ${WHATSAPP_NUMBER.slice(3, 7)} ${WHATSAPP_NUMBER.slice(7)}`
    : `+${WHATSAPP_NUMBER}`;

export const WHATSAPP_TEL = `+${WHATSAPP_NUMBER}`;

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
