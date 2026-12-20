"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ArticleReaderModal } from "@/components/article-reader-modal";
import { StorefrontShell } from "@/components/storefront-shell";
import { journalArticles, type JournalArticle } from "@/data/journal";

export default function JournalPage() {
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(null);

  return (
    <StorefrontShell>
      <section className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <p className="eyebrow">Notes from the mirror</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl md:text-6xl">
          A little <em>beauty talk.</em>
        </h1>
        <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted-foreground">The VELMORA journal · Vol. 01</p>
        <div className="journal-grid mt-10 grid gap-5 md:grid-cols-3">
          {journalArticles.map((article) => (
            <article key={article.id} className={`journal-card ${article.featured ? "journal-card-feature" : ""}`}>
              <button
                type="button"
                className="contents text-left"
                onClick={() => setActiveArticle(article)}
                aria-label={`Read article: ${article.title}`}
              >
                <Image
                  src={article.image}
                  alt={article.imageAlt}
                  width={article.featured ? 1600 : 1024}
                  height={article.featured ? 1200 : 1024}
                />
                <p className="journal-meta">{article.meta}</p>
                <h3>{article.title}</h3>
              </button>
              <button type="button" className="journal-link" onClick={() => setActiveArticle(article)}>
                {article.linkLabel} <ArrowUpRight className="size-4" />
              </button>
            </article>
          ))}
        </div>
      </section>
      <ArticleReaderModal article={activeArticle} onClose={() => setActiveArticle(null)} />
    </StorefrontShell>
  );
}
