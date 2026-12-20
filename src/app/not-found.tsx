import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StorefrontShell } from "@/components/storefront-shell";

export const metadata: Metadata = {
  title: "Page not found | VELMORA.",
};

export default function NotFound() {
  return (
    <StorefrontShell>
      <main className="relative overflow-hidden">
        <section className="mx-auto flex min-h-[64vh] max-w-[760px] flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
          <span
            className="font-display pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-[11rem] leading-none text-primary/[0.06] sm:text-[16rem]"
            aria-hidden="true"
          >
            404
          </span>
          <p className="eyebrow relative">Error 404</p>
          <h1 className="font-display relative mt-4 text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
            This ritual could <em className="text-primary">not be found.</em>
          </h1>
          <p className="relative mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            The page you’re looking for may have moved, sold out, or never existed. Let’s find you something lovely instead.
          </p>
          <div className="relative mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center gap-2 bg-primary px-7 text-xs uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
            >
              Return home
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-12 items-center justify-center gap-2 border border-foreground/30 px-7 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-secondary"
            >
              Shop the edit <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>
    </StorefrontShell>
  );
}
