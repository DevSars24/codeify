/**
 * App-wide constants that are safe to import from both server and client
 * components. Keep secrets out of this file.
 */

export const ADMIN_EMAIL = "saurabhsingh100605@gmail.com";

const PITCH_SUBJECT = "Story pitch — The AI Engineer's Journal";
const PITCH_BODY = [
  "Hi Codeify team,",
  "",
  "I'd like to contribute a story.",
  "",
  "Topic:",
  "What readers will learn:",
  "Relevant stage (foundations, models, systems, or shipping):",
  "Link to outline or draft (optional):",
  "",
  "Thanks!",
].join("\r\n");

/** Pre-filled mailto used by every "pitch a story" call to action. */
export const CONTRIBUTION_LINK = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(
  PITCH_SUBJECT
)}&body=${encodeURIComponent(PITCH_BODY)}`;

/** Returns true when the given email belongs to the site admin. */
export function isAdminEmail(email?: string | null): boolean {
  return Boolean(email) && email!.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}
