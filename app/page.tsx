import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, siteConfig } from "@/lib/site";

// The landing UI is a client component (it animates on scroll), and client
// components cannot export metadata. This thin server wrapper owns the SEO.
export const metadata: Metadata = {
  // `absolute` skips the "%s · CodeSaarthi" template for the home page.
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": absoluteUrl("/#app"),
  name: siteConfig.name,
  url: absoluteUrl("/"),
  description: siteConfig.description,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (web browser)",
  browserRequirements: "Requires JavaScript",
  featureList: [
    "AI code review in 11 programming languages",
    "Data structures and algorithms practice arena",
    "AI-estimated complexity and edge-case analysis",
    "Timed coding contests with a global leaderboard",
    "Project-based development labs",
    "Live mentor sessions",
  ],
  publisher: { "@id": absoluteUrl("/#organization") },
};

export default function Page() {
  return (
    <>
      <JsonLd data={appJsonLd} />
      <LandingPage />
    </>
  );
}
