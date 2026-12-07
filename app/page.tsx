import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Terminal,
  Cpu,
  Zap,
  ArrowRight,
  ShieldCheck,
  Command,
  Layers,
  Sparkles,
  ChevronRight,
  Code2,
  Smartphone,
  Trophy,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import LandingMotion from "@/components/LandingMotion";
import TypingText from "@/components/TypingText";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  // `absolute` skips the "%s · CodeSaarthi" template for the home page.
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

const TYPING_LINES = [
  "return ai_simulate_execution(code)",
  "optimize_time_complexity(O(N))",
  "detect_hidden_edge_cases(testcases)",
  "stream_instant_mentor_feedback()",
];

const FEATURES = [
  {
    icon: Terminal,
    title: "Simulated Execution",
    desc: "Test custom inputs without waiting for heavy sandbox containers. AI predicts exact console output in sub-200ms.",
    tag: "Try your own inputs",
  },
  {
    icon: Cpu,
    title: "Algorithmic Review",
    desc: "Submissions receive instant asymptotic complexity analysis (O(N) time/space) and concrete edge-case diagnostics.",
    tag: "Reason about tradeoffs",
  },
  {
    icon: Zap,
    title: "11-Language Playground",
    desc: "Instant code review, auto-fix, and logic explanations across Python, Java, C++, JS, TS, Go, Rust, and more.",
    tag: "Room to experiment",
  },
];

const SHOWCASE = [
  {
    image: "/assets/anime_mobile_coder.jpg",
    alt: "Student solving a coding interview round on a phone with floating result cards",
    label: "01 / Mobile Coding Rounds",
    title: "Solve Coding Rounds Anywhere",
    desc: "Practice core algorithmic rounds with instant AI execution feedback from your phone or laptop. Responsive editor layout with quick testcase passes (15/15).",
  },
  {
    image: "/assets/anime_coding_contest.jpg",
    alt: "Competitive coding tournament with a live leaderboard",
    label: "02 / Competitive Battles",
    title: "Live Tournament & Leaderboard",
    desc: "Compete in live algorithmic contests, test against hidden edge cases, and climb global tiers from Knight to Grandmaster with verified attempt saves.",
  },
  {
    image: "/assets/anime_coder_hero.jpg",
    alt: "Multi-language code playground with AI simulation and auto-fix",
    label: "03 / 11-Language Studio",
    title: "Multi-Language AI Code Studio",
    desc: "Instant execution, auto-fix, and logic explanations across Python, Java, C++, TypeScript, Go, Rust, Ruby, PHP, and more.",
  },
  {
    image: "/assets/DSA-arena.jpg",
    alt: "Algorithm practice arena with structured topic tracks",
    label: "04 / Algorithmic Arena",
    title: "Structured Topic Tracks",
    desc: "Over 50 curated problem sets covering Arrays, DP, Trees, Graphs, and Greedy techniques with AI asymptotic complexity analysis.",
  },
];

const FOOTER_LINKS = [
  { label: "Dashboard", href: "/welcome" },
  { label: "Playground", href: "/home" },
  { label: "DSA Arena", href: "/dsa" },
  { label: "Blog", href: "/blogs" },
  { label: "Leaderboard", href: "/leaderboard" },
];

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
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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

export default function LandingPage() {
  return (
    <>
      <JsonLd data={appJsonLd} />
      <Navbar />
      <LandingMotion className="min-h-screen bg-black text-foreground overflow-x-hidden relative">
        {/* ─── Hero ─────────────────────────────────────────────────── */}
        <section className="pt-28 pb-16 sm:pt-32 sm:pb-20 md:pt-44 md:pb-28 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6 sm:space-y-7">
              <div className="hero-line badge-pill inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 px-3.5 py-1.5 border-white/[0.15]">
                <span className="flex h-2 w-2 relative shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-white/90 font-mono">A workspace for the long game</span>
                <span className="hidden text-white/20 sm:inline" aria-hidden="true">|</span>
                <span className="hidden text-[#c9d0be] font-mono sm:inline">Learn by building</span>
                <ChevronRight size={13} className="hidden text-muted-foreground/60 sm:block" aria-hidden="true" />
              </div>

              <h1 className="hero-line max-w-2xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl lg:text-[4.15rem]">
                Get better at the parts of code that{" "}
                <span className="text-[#c5ceb9]">take practice.</span>
              </h1>

              <p className="hero-line text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                A calm place to work through problems, try ideas in code, and see how far you&apos;ve come. Pick a challenge, open the editor, and start where you are.
              </p>

              {/* Real links (not onClick handlers) so they work without JS and can be crawled and prefetched. */}
              <div className="hero-line flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/welcome" className="btn-cyber min-h-12 text-sm font-semibold sm:min-h-0">
                  <span>Find your next challenge</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/home" className="btn-secondary min-h-12 text-sm font-medium sm:min-h-0">
                  <Code2 size={16} className="text-violet-400" aria-hidden="true" />
                  <span>Open the coding studio</span>
                </Link>
              </div>

              <ul className="hero-line pt-2 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <ShieldCheck size={15} className="text-emerald-400" aria-hidden="true" />
                  <span>Practice with instant feedback</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
                  <span>11 languages to explore</span>
                </li>
                <li className="flex items-center gap-2">
                  <Smartphone size={14} className="text-violet-400" aria-hidden="true" />
                  <span>Pick up on any screen</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6 hero-visual">
              <div className="relative group rounded-2xl overflow-hidden glass-card border border-white/[0.12] p-1.5">
                <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full rounded-xl overflow-hidden bg-black">
                  <Image
                    src="/assets/anime_mobile_coder.jpg"
                    alt="Student solving coding rounds on a phone with floating AI feedback cards"
                    fill
                    priority
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    sizes="(max-width: 1024px) 100vw, 560px"
                  />

                  <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1 rounded-full bg-black/90 border border-white/20 text-[11px] font-mono text-white">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                    <span>Mobile Round · Active</span>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/90 border border-white/20 text-[10px] font-mono text-white">
                    <Zap size={11} className="text-yellow-400" aria-hidden="true" />
                    <span>15/15 Passed</span>
                  </div>

                  {/* Decorative mock terminal: hidden from assistive tech. */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-2 inset-x-2 sm:bottom-3 sm:inset-x-3 p-3 sm:p-3.5 rounded-xl bg-black/85 backdrop-blur-xl border border-white/[0.12] text-xs font-mono shadow-2xl"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground pb-2 border-b border-white/[0.08] mb-2">
                      <span className="text-emerald-400 flex min-w-0 items-center gap-1.5">
                        <Terminal size={12} className="shrink-0" />
                        <span className="truncate">mobile_contest_eval.py</span>
                      </span>
                      <span className="shrink-0 text-[10px] text-cyan-300 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                        Groq LPU 18ms
                      </span>
                    </div>

                    <div className="text-muted-foreground truncate text-[11px] sm:text-xs">
                      <span className="text-violet-400">def</span>{" "}
                      <span className="text-cyan-400">verify_contest_solution</span>(code, testcases):
                    </div>
                    {/* Fixed height so the typing effect never shifts layout. */}
                    <div className="pl-3 h-4 overflow-hidden whitespace-nowrap text-emerald-300 text-[11px] sm:text-xs">
                      <TypingText text={TYPING_LINES} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Platform capabilities ────────────────────────────────── */}
        <section id="features" aria-labelledby="features-heading" className="py-16 sm:py-24 px-4 sm:px-6 border-t border-white/[0.06] relative">
          <div className="max-w-6xl mx-auto">
            <div className="mb-10 sm:mb-14 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[#b8c5a6] mb-3 font-mono text-xs uppercase tracking-wider">
                <Layers size={13} aria-hidden="true" /> Made for learning by doing
              </div>
              <h2 id="features-heading" className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-frost mb-3">
                A little structure goes a long way.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Practice, experiment, and learn from useful feedback—without turning every session into a race.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {FEATURES.map(({ icon: Icon, title, desc, tag }) => (
                <article
                  key={title}
                  className="feature-card glass-card p-5 sm:p-6 group transition-all duration-300 hover:border-white/30 hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="w-11 h-11 shrink-0 rounded-xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-center transition-all group-hover:scale-105 group-hover:border-white/[0.2]">
                      <Icon size={20} className="text-white" aria-hidden="true" />
                    </div>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-white/[0.08] bg-white/[0.02] text-muted-foreground">
                      {tag}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-foreground group-hover:text-white transition-colors">
                    {title}
                  </h3>
                  <p className="text-[13px] sm:text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Visual showcase ──────────────────────────────────────── */}
        <section aria-labelledby="showcase-heading" className="py-16 sm:py-24 px-4 sm:px-6 border-t border-white/[0.06]">
          <div className="max-w-6xl mx-auto">
            <div className="mb-10 sm:mb-14 text-center max-w-2xl mx-auto space-y-3">
              <div className="badge-pill inline-flex mx-auto border-violet-500/30 text-violet-300">
                <Sparkles size={12} className="text-violet-400" aria-hidden="true" /> Feature Visual Tour
              </div>
              <h2 id="showcase-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-frost">
                The Platform in Action
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Take a look at the developer workspace designed for deep focus, crisp dark aesthetics, and zero distractions.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              {SHOWCASE.map(({ image, alt, label, title, desc }) => (
                <article
                  key={title}
                  className="group glass-card overflow-hidden hover:border-white/30 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                    <Image
                      src={image}
                      alt={alt}
                      fill
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-500 opacity-90 group-hover:opacity-100"
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 560px"
                    />
                    <span className="absolute top-3 left-3 text-[10px] font-mono px-2.5 py-1 rounded-full bg-black/90 border border-white/20 text-white">
                      {label}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="text-lg font-semibold mb-2 group-hover:text-white transition-colors">{title}</h3>
                    <p className="text-[13px] sm:text-xs text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Bottom CTA ───────────────────────────────────────────── */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 border-t border-white/[0.06] relative bg-black">
          <div className="max-w-xl mx-auto text-center relative z-10 space-y-5">
            <div className="badge-pill inline-flex mx-auto border-white/20 text-white">
              <Trophy size={13} aria-hidden="true" /> Join Thousands of Developers
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-white">
              Make a little progress today.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Choose a problem, make a small attempt, and leave with something new to think about.
            </p>
            <div className="pt-2">
              <Link href="/welcome" className="btn-cyber w-full px-8 h-12 text-sm font-semibold sm:w-auto">
                <span>Open your workspace</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </LandingMotion>

      {/* ─── Footer ───────────────────────────────────────────────── */}
      <footer className="py-10 sm:py-12 px-4 sm:px-6 border-t border-white/[0.06] bg-black pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
              <Command size={14} className="text-foreground" aria-hidden="true" />
            </div>
            <span className="font-semibold text-foreground tracking-tight">CodeSaarthi</span>
            <span className="text-[10px] font-mono px-1.5 rounded bg-white/[0.04] border border-white/[0.08]">v2</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {FOOTER_LINKS.map(({ label, href }) => (
              <Link key={href} href={href} className="py-1 hover:text-foreground transition-colors">
                {label}
              </Link>
            ))}
          </nav>
          <p className="font-mono text-[11px] text-muted-foreground/60">
            © {new Date().getFullYear()} CodeSaarthi · All rights reserved
          </p>
        </div>
      </footer>
    </>
  );
}
