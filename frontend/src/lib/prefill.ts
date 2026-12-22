/**
 * Hands the hero's email field over to the Let's Talk form without putting
 * the address in the URL, where analytics, logs and browser history would
 * record it.
 */
const KEY = "scaliify_prefill_email";

export function stashPrefillEmail(email: string): void {
  try {
    sessionStorage.setItem(KEY, email);
  } catch {
    // storage blocked: the visitor just types the address again
  }
}

/** Reads and clears the stashed email (one-time use). */
export function takePrefillEmail(): string | null {
  try {
    const email = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return email;
  } catch {
    return null;
  }
}
