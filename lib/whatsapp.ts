import { siteConfig } from "@/lib/site-config";

/** Mensaje que llega ya escrito al abrir WhatsApp desde la web. */
export const WHATSAPP_BOOKING_TEXT = "Hola, quiero reservar cita 🐾";

/**
 * Enlace a WhatsApp del salón (número de WhatsApp Business donde contesta
 * Xena, la asistente que reserva citas).
 */
export function whatsappUrl(text: string = WHATSAPP_BOOKING_TEXT): string {
  const digits = siteConfig.phones.whatsapp.replace(/\D/g, "");
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${q}`;
}
