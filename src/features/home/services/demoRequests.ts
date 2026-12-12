/**
 * Saves a demo request so it is never lost, even when the visitor does not go
 * on to send the WhatsApp message.
 *
 * Where it is stored: the `demo_requests` table in the project's Supabase
 * database (see supabase/migrations/20261213_demo_requests.sql — that file has
 * to be run once in the Supabase SQL Editor before saving works). The table
 * accepts new rows from the public site and nothing else: visitors cannot
 * read, change or delete what is in it. The team reads the list in the
 * Supabase dashboard under Table Editor → demo_requests.
 *
 * Why a plain fetch and not the shared Supabase client: this call must always
 * go out as an anonymous visitor. The shared client attaches the session of
 * whoever is logged in, and a stale session there would make the save fail.
 *
 * This is the single place that decides where requests are stored. To move
 * them to the backend later, change this function and nothing else.
 */

export interface DemoRequestInput {
  name: string;
  institute: string;
  city: string;
  whatsapp: string;
  email: string;
  /** Language the visitor was reading the page in. */
  language: 'en' | 'ml';
}

const SAVE_TIMEOUT_MS = 8000;

/** Digits only, so "+91 98765 43210" and "9876543210" are judged the same way. */
export const whatsappDigits = (value: string): string => value.replace(/\D/g, '');

/**
 * A number we can actually reach: 10 digits, or 10 digits with a country code
 * in front (up to 13 in all).
 */
export const isValidWhatsapp = (value: string): boolean => {
  const digits = whatsappDigits(value);
  return digits.length >= 10 && digits.length <= 13;
};

/**
 * Returns true only when the request is confirmed saved. Any failure — table
 * not created yet, network down, timeout — returns false, and the caller must
 * then send the visitor to WhatsApp instead of telling them it worked.
 */
export async function saveDemoRequest(input: DemoRequestInput): Promise<boolean> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publicKey) return false;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), SAVE_TIMEOUT_MS);

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/demo_requests`, {
      method: 'POST',
      headers: {
        apikey: publicKey,
        Authorization: `Bearer ${publicKey}`,
        'Content-Type': 'application/json',
        // No row is returned: visitors have no permission to read this table.
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        name: input.name.trim(),
        institute: input.institute.trim(),
        city: input.city.trim() || null,
        whatsapp: whatsappDigits(input.whatsapp),
        email: input.email.trim() || null,
        language: input.language,
        source: 'landing-demo-form',
      }),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}
