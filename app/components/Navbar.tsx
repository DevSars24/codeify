"use client";

import Link from "next/link";
import { Menu, X, Command, LogOut } from "lucide-react";
import { useCallback, useState, useEffect, useRef } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { SignedIn, SignedOut, SignOutButton, UserButton, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";

const PUBLIC_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Playground", href: "/home" },
  { label: "Blogs", href: "/blogs" },
  { label: "Leaderboard", href: "/leaderboard" },
];

const PROTECTED_LINKS = [
  { label: "DSA Arena", href: "/dsa" },
  { label: "Dev Lab", href: "/dev" },
  { label: "Playground", href: "/home" },
  { label: "Sessions", href: "/sessions" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Blogs", href: "/blogs" },
  { label: "Mission Logs", href: "/history" },
];

const MOBILE_MENU_ID = "mobile-nav-menu";

function isActive(pathname: string, href: string): boolean {
  if (href.includes("#")) return false; // in-page anchors are never "current page"
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const { isSignedIn } = useUser();
  const pathname = usePathname();
  // Remember which route the menu was opened on. Navigating changes
  // `pathname`, so the menu closes itself (back/forward included) without
  // needing an effect to reset state.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const isOpen = openOnPath === pathname;
  const setIsOpen = useCallback(
    (next: boolean | ((open: boolean) => boolean)) =>
      setOpenOnPath((current) => {
        const open = current === pathname;
        return (typeof next === "function" ? next(open) : next) ? pathname : null;
      }),
    [pathname]
  );
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const links = isSignedIn ? PROTECTED_LINKS : PUBLIC_LINKS;

  useEffect(() => {
    // Only touch state when the threshold is crossed, not on every scroll event.
    const onScroll = () => {
      const next = window.scrollY > 15;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };
    // If the viewport grows past the mobile breakpoint, the menu is hidden by
    // CSS; make sure state agrees so it does not reappear on resize back.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onBreakpoint = (e: MediaQueryListEvent) => {
      if (e.matches) setIsOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [isOpen, setIsOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div
          className={`flex h-13 items-center justify-between gap-2 rounded-2xl border px-3 transition-all duration-300 sm:px-5 ${
            scrolled
              ? "border-white/[0.16] bg-[#171a18]/80 shadow-xl shadow-black/35"
              : "border-white/[0.12] bg-[#171a18]/65 shadow-lg shadow-black/25"
          }`}
          style={{
            backdropFilter: "blur(24px) saturate(145%)",
            WebkitBackdropFilter: "blur(24px) saturate(145%)",
            boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.12), 0 16px 36px -10px rgba(0, 0, 0, 0.42)",
          }}
        >
          {/* Brand */}
          <Link href="/" aria-label="CodeSaarthi home" className="group flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.15] bg-white/[0.055] text-[#c9d0be] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md transition-all duration-300 group-hover:border-white/[0.25] group-hover:bg-white/[0.1]">
              <Command size={14} className="transition-transform group-hover:scale-105" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tracking-tight text-foreground">CodeSaarthi</span>
              <span className="hidden rounded border border-white/[0.08] bg-white/[0.04] px-1.5 font-mono text-[9px] text-muted-foreground sm:inline-flex">
                v2
              </span>
            </div>
          </Link>

          {/* Desktop links. Seven signed-in links only fit from `lg` up, so
              tablets get the menu button instead of an overflowing row. */}
          <nav aria-label="Primary" className="hidden min-w-0 items-center gap-0.5 lg:flex xl:gap-1">
            {links.map(({ label, href }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={label}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium transition-all duration-200 xl:px-3 ${
                    active
                      ? "border border-white/[0.12] bg-white/[0.075] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
                      : "border border-transparent text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            <ThemeToggle />

            <SignedOut>
              <Link
                href="/sign-in"
                className="rounded-full px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-9 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.08] px-4 text-xs font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-all hover:bg-white/[0.13]"
              >
                Get started
              </Link>
            </SignedOut>

            <SignedIn>
              <Link
                href="/welcome"
                className="inline-flex h-9 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.07] px-4 text-xs font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md transition-all duration-200 hover:bg-white/[0.12]"
              >
                Dashboard
              </Link>
              <SignOutButton>
                <button
                  type="button"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-xs font-medium text-muted-foreground backdrop-blur-md transition-all duration-200 hover:bg-white/[0.08] hover:text-foreground"
                  title="Sign out"
                >
                  <LogOut size={12} aria-hidden="true" />
                  <span>Exit</span>
                </button>
              </SignOutButton>
              <UserButton />
            </SignedIn>
          </div>

          {/* Mobile / tablet controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              ref={toggleRef}
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.05] text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-colors hover:text-foreground"
              onClick={() => setIsOpen((v) => !v)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls={MOBILE_MENU_ID}
            >
              {isOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile menu. Height is capped to the viewport and scrolls, so every
            link stays reachable on short screens and in landscape. */}
        {isOpen && (
          <div
            id={MOBILE_MENU_ID}
            className="mt-2 flex max-h-[calc(100dvh-6rem)] flex-col gap-1 overflow-y-auto overscroll-contain rounded-2xl border border-white/[0.14] bg-[#171a18]/95 p-3 shadow-[0_24px_70px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {links.map(({ label, href }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-xl px-3 text-sm transition-colors ${
                      active
                        ? "bg-white/[0.08] text-foreground"
                        : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-1 flex items-center justify-between gap-3 border-t border-white/[0.09] pt-3">
              <SignedOut>
                <Link
                  href="/sign-in"
                  onClick={() => setIsOpen(false)}
                  className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-white/[0.12] px-3 text-sm text-muted-foreground transition hover:text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setIsOpen(false)}
                  className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Get started
                </Link>
              </SignedOut>

              <SignedIn>
                <Link
                  href="/welcome"
                  onClick={() => setIsOpen(false)}
                  className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Dashboard
                </Link>
                <SignOutButton>
                  <button
                    type="button"
                    className="flex min-h-11 items-center gap-1.5 px-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </SignOutButton>
                <UserButton />
              </SignedIn>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
