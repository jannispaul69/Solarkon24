import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { ratgeberArticles } from "@/data/ratgeber";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Ratgeber – Wissen rund um Balkonkraftwerke",
  description:
    "Verständliche Ratgeber-Beiträge zu Balkonkraftwerken: Halterung, Speicher, Versand und Vorbereitung der Montage – ohne Fachjargon erklärt.",
  alternates: { canonical: "/ratgeber" },
};

export default function RatgeberPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Ratgeber</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Gut informiert zur eigenen Solaranlage: In unseren Beiträgen erklären
        wir verständlich, worauf es bei Auswahl, Montage und Betrieb ankommt.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {ratgeberArticles.map((article) => (
          <Link
            key={article.slug}
            href={`/ratgeber/${article.slug}`}
            className="group"
          >
            <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
              <CardBody className="flex h-full flex-col">
                <h2 className="text-lg font-semibold text-heading group-hover:text-primary">
                  {article.title}
                </h2>
                <p className="mt-2 text-sm text-muted">{article.excerpt}</p>
                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="text-xs text-muted">
                    {formatDate(article.publishedAt)} · Lesezeit ca.{" "}
                    {article.readingMinutes} Minuten
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Lesen{" "}
                    <ArrowRight
                      size={16}
                      aria-hidden
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
