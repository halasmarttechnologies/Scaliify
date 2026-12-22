/**
 * Splits a single "Full name" field into first and last name for the lead
 * API. Everything after the first word is the last name; a one-word name has
 * an empty last name (the API accepts that).
 */
export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
}
