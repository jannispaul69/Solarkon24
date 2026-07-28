import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { shopConfig } from "@/config/shop";
import { getRatgeberArticle, ratgeberArticles } from "@/data/ratgeber";
import { formatDate } from "@/lib/format";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ratgeberArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getRatgeberArticle(slug);
  if (!article) return {};

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/ratgeber/${article.slug}` },
  };
}

export default async function RatgeberArticlePage({
  params,
}: ArticlePageProps) {
  const { slug } = await params;
  const article = getRatgeberArticle(slug);
  if (!article) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    inLanguage: "de-DE",
    author: { "@type": "Organization", name: shopConfig.name },
    publisher: { "@type": "Organization", name: shopConfig.name },
    mainEntityOfPage: `${shopConfig.baseUrl}/ratgeber/${article.slug}`,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <nav aria-label="Brotkrumen" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-primary hover:underline">
              Startseite
            </Link>
          </li>
          <li aria-hidden className="flex items-center">
            <ChevronRight size={14} />
          </li>
          <li>
            <Link
              href="/ratgeber"
              className="hover:text-primary hover:underline"
            >
              Ratgeber
            </Link>
          </li>
          <li aria-hidden className="flex items-center">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page" className="text-heading">
            {article.title}
          </li>
        </ol>
      </nav>

      <article className="mt-8">
        <h1 className="text-3xl font-semibold sm:text-4xl">{article.title}</h1>
        <p className="mt-3 text-sm text-muted">
          Veröffentlicht am {formatDate(article.publishedAt)} · Lesezeit ca.{" "}
          {article.readingMinutes} Minuten
        </p>

        {article.sections.map((section, index) => (
          <section key={section.heading ?? index} className="mt-8">
            {section.heading ? (
              <h2 className="text-xl font-semibold sm:text-2xl">
                {section.heading}
              </h2>
            ) : null}
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 leading-relaxed text-ink">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </article>

      <aside className="mt-12 rounded-card border border-line bg-tint-soft p-6 sm:p-8">
        <h2 className="text-xl font-semibold">
          Bereit für Ihr eigenes Solarsystem?
        </h2>
        <p className="mt-2 text-muted">
          Finden Sie mit wenigen Angaben ein Set, das zu Ihrer Wohnsituation
          passt – oder stellen Sie uns Ihre Fragen in einer unverbindlichen
          Beratung.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/konfigurator">Set konfigurieren</ButtonLink>
          <ButtonLink href="/beratung" variant="outline">
            Beratung anfragen
          </ButtonLink>
        </div>
      </aside>
    </div>
  );
}
