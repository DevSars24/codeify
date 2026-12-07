import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/**
 * Routes reachable without signing in. Keep this list in step with
 * PUBLIC_ROUTES in app/lib/site.ts so crawlers can reach what we advertise.
 */
const isPublicRoute = createRouteMatcher([
  "/",
  // The playground is open to visitors ("Instant Playground Mode")...
  "/home(.*)",
  // ...so the AI endpoint it calls must be too. Anonymous callers are
  // rate limited per IP inside the handler.
  "/api/gemini",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/blogs(.*)",
  "/api/blogs(.*)",
  // Admin-only, but enforced in the handler so it can answer with JSON.
  "/api/upload",
  // Social share card: link-preview bots are never signed in.
  "/opengraph-image(.*)",
  "/twitter-image(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // Must be awaited: protect() rejects for signed-out users, and an
  // un-awaited rejection would let the request through.
  if (!isPublicRoute(req)) await auth.protect();
});

export const config = {
  // Skip Next internals and any path with a file extension (static assets,
  // robots.txt, sitemap.xml, the web manifest).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
