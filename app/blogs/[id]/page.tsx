import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Calendar, Database, Edit, Layers, PenLine, Sparkles } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteBlogButton from "@/components/DeleteBlogButton";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import JsonLd from "@/components/JsonLd";
import { getViewer } from "@/lib/auth";
import { excerpt, getBlog } from "@/lib/blogs";
import { CONTRIBUTION_LINK } from "@/lib/config";
import { absoluteUrl, siteConfig } from "@/lib/site";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const article = await getBlog(id);
  if (!article) return { title: "Article not found", robots: { index: false, follow: false } };

  const description = excerpt(article.content, 160) || siteConfig.description;
  const path = `/blogs/${article.id}`;
  const images = article.imageUrl ? [{ url: article.imageUrl, alt: article.title }] : undefined;

  return {
    title: article.title,
    description,
    keywords: article.domains,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      url: path,
      publishedTime: new Date(article.createdAt).toISOString(),
      modifiedTime: new Date(article.updatedAt ?? article.createdAt).toISOString(),
      authors: [siteConfig.author.name],
      tags: article.domains,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}

export default async function BlogPage({ params }: PageProps) {
  const { id } = await params;

  // getBlog is request-cached, so this reuses the generateMetadata query.
  const [article, { isAdmin }] = await Promise.all([getBlog(id), getViewer()]);
  if (!article) return notFound();

  const published = new Date(article.createdAt);
  const publishedDate = new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(published);

  const url = absoluteUrl(`/blogs/${article.id}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        headline: article.title,
        description: excerpt(article.content, 200),
        datePublished: published.toISOString(),
        dateModified: new Date(article.updatedAt ?? article.createdAt).toISOString(),
        keywords: article.domains.join(", "),
        ...(article.imageUrl ? { image: [absoluteUrl(article.imageUrl)] } : {}),
        author: { "@type": "Person", name: siteConfig.author.name, url: siteConfig.author.url },
        publisher: { "@id": absoluteUrl("/#organization"), name: siteConfig.name },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Journal", item: absoluteUrl("/blogs") },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#0b0d0e] text-[#f4f1e9]">
      <JsonLd data={jsonLd} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link href="/blogs" className="inline-flex items-center gap-2 text-sm text-[#aaa99f] transition hover:text-[#f4f1e9]">
              <ArrowLeft size={16} /> Back to the journal
            </Link>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/blog/edit/${article.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.13] bg-white/[0.045] px-3.5 py-2 text-xs font-medium text-[#e9e5db] shadow-[inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <Edit size={13} /> Edit story
                </Link>
                <DeleteBlogButton id={article.id} />
              </div>
            )}
          </div>

          <header className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.13] bg-[#171a18]/65 px-6 py-8 shadow-[0_24px_70px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl sm:px-10 sm:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-[#a9b49b]/[0.08] blur-[90px]" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-px w-2/3 bg-gradient-to-r from-[#c9b88e]/35 to-transparent" />
            <div className="relative">
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="mr-2 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#b8c5a6]">
                  <Sparkles size={13} strokeWidth={1.5} /> A field note
                </span>
                {article.domains.map((domain: string) => (
                  <span key={domain} className="rounded-full border border-white/[0.12] bg-white/[0.045] px-3 py-1.5 text-[10px] font-medium tracking-wide text-[#dad8cd] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
                    {domain}
                  </span>
                ))}
              </div>
              <h1 className="max-w-3xl break-words font-serif text-3xl font-normal leading-[1.14] tracking-[-0.04em] text-[#f2efe7] sm:text-5xl sm:leading-[1.12]">
                {article.title}
              </h1>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.09] pt-5 text-xs text-[#a6a79d]">
                <span className="inline-flex items-center gap-2">
                  <Calendar size={14} className="text-[#b9c3aa]" strokeWidth={1.5} />{" "}
                  <time dateTime={published.toISOString()}>{publishedDate}</time>
                </span>
                {article.source && (
                  <span className="inline-flex items-center gap-2">
                    <Database size={14} className="text-[#b9c3aa]" strokeWidth={1.5} /> {article.source}
                  </span>
                )}
                {article.pattern && (
                  <span className="inline-flex items-center gap-2">
                    <Layers size={14} className="text-[#b9c3aa]" strokeWidth={1.5} /> {article.pattern}
                  </span>
                )}
              </div>
            </div>
          </header>

          {article.imageUrl && (
            <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-[1.5rem] border border-white/[0.13] bg-[#171a18] shadow-[0_24px_70px_rgba(0,0,0,0.24)]">
              <Image
                src={article.imageUrl}
                alt={article.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 1200px"
              />
            </div>
          )}

          {/* Typography lives in globals.css (.prose-journal): the Tailwind
              typography plugin is not installed, so `prose-*` utilities
              would compile to nothing. */}
          <article className="prose-journal mx-auto mt-10 max-w-3xl">
            <MarkdownRenderer content={article.content} />
          </article>

          <div className="mx-auto mt-14 max-w-3xl border-t border-white/[0.09] pt-8">
            <div className="flex flex-col gap-5 rounded-[1.5rem] border border-white/[0.13] bg-[#171a18]/60 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#b8c5a6]">
                  <Sparkles size={14} strokeWidth={1.5} /> Keep the knowledge moving
                </div>
                <p className="mt-2 text-sm text-[#aaa99f]">Have a lesson, build, or hard-won insight to share?</p>
              </div>
              <a
                href={CONTRIBUTION_LINK}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.07] px-4 py-2.5 text-sm font-medium text-[#f0eee7] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.11]"
              >
                <PenLine size={15} /> Pitch a story <ArrowUpRight size={15} className="text-[#b9c3aa]" />
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
