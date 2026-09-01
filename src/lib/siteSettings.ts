import { supabase } from "@/integrations/supabase/client";

export const DEFAULT_WHATSAPP_NUMBER = "8801317832848";

/** Normalize a Bangladeshi/international number into wa.me digit form. */
export function normalizeWhatsAppNumber(input: string): string {
  const digits = (input || "").replace(/\D/g, "");
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `880${digits.slice(1)}`;
  if (digits.startsWith("1") && digits.length === 10) return `880${digits}`;
  return digits;
}

export async function getWhatsAppNumber(): Promise<string> {
  try {
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "whatsapp_number")
      .maybeSingle();
    return normalizeWhatsAppNumber(data?.value || DEFAULT_WHATSAPP_NUMBER);
  } catch {
    return DEFAULT_WHATSAPP_NUMBER;
  }
}
