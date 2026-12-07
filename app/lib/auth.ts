import { currentUser } from "@clerk/nextjs/server";
import { isAdminEmail } from "./config";

type ClerkUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

function primaryEmail(user: ClerkUser | null): string | undefined {
  if (!user) return undefined;
  const primary = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId);
  return (primary ?? user.emailAddresses[0])?.emailAddress;
}

/**
 * Resolves the signed-in user and whether they are the site admin.
 * Never throws: an auth outage degrades to "signed out".
 */
export async function getViewer(): Promise<{ user: ClerkUser | null; email?: string; isAdmin: boolean }> {
  try {
    const user = await currentUser();
    const email = primaryEmail(user);
    return { user, email, isAdmin: isAdminEmail(email) };
  } catch (err) {
    console.warn("[auth] Unable to resolve current user:", err instanceof Error ? err.message : err);
    return { user: null, email: undefined, isAdmin: false };
  }
}
