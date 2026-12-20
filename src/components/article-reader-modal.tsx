"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { JournalArticle } from "@/data/journal";

export function ArticleReaderModal({
  article,
  onClose,
}: {
  article: JournalArticle | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!article) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [article, onClose]);

  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[oklch(15%_0.02_350_/_0.48)] px-0 sm:items-center sm:px-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-reader-title"
        className="relative max-h-[92vh] w-full max-w-[720px] overflow-y-auto border border-border bg-background shadow-[0_24px_60px_oklch(25%_0.04_350_/_0.18)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close article"
          className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center bg-background/90 text-muted-foreground hover:text-foreground"
          onClick={onClose}
        >
          <X className="size-4" />
        </button>

        <div className="relative aspect-[16/10] w-full bg-secondary/40">
          <Image src={article.image} alt={article.imageAlt} fill className="object-cover" sizes="720px" />
        </div>

        <article className="px-6 py-8 md:px-10 md:py-10">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{article.meta}</p>
          <h2 id="article-reader-title" className="font-display mt-3 text-3xl leading-tight md:text-4xl">
            {article.title}
          </h2>
          <div className="mt-6 space-y-4 text-sm leading-7 text-foreground/90 md:text-[15px]">
            {article.body.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-8 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            The VELMORA journal · Vol. 01
          </p>
        </article>
      </div>
    </div>
  );
}
