"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Entrance animations for the landing page.
 *
 * This is the only client-side piece of the page: the content itself is
 * passed in as server-rendered children, so it ships as plain HTML and the
 * animation is a progressive enhancement. Targets are found by class name
 * (`.hero-line`, `.hero-visual`, `.feature-card`) within this wrapper.
 */
export default function LandingMotion({ children, className }: { children: ReactNode; className?: string }) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        ".hero-line",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }
      );

      gsap.fromTo(
        ".hero-visual",
        { opacity: 0, scale: 0.96, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.7, delay: 0.2, ease: "power3.out" }
      );

      gsap.fromTo(
        ".feature-card",
        { opacity: 0, y: 24 },
        {
          scrollTrigger: { trigger: "#features", start: "top 80%", once: true },
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.12,
          ease: "power2.out",
        }
      );
    },
    { scope }
  );

  return (
    <main ref={scope} id="main-content" className={className}>
      {children}
    </main>
  );
}
