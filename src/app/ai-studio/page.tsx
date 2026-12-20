"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AiStudioSection } from "@/components/ai-studio";
import { StorefrontShell } from "@/components/storefront-shell";

export default function AiStudioPage() {
  return (
    <StorefrontShell>
      <div className="announcement-bar flex min-h-9 items-center justify-center gap-2 px-4 text-center text-[10px] font-medium uppercase tracking-[0.13em]">
        <Sparkles className="size-3" aria-hidden="true" /> AI Beauty Studio · powered by Gemini, real VELMORA products
      </div>
      <main className="mx-auto max-w-[1380px] px-4 pt-8 sm:px-6 lg:px-10">
        <p className="eyebrow">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <span className="mx-2 text-muted-foreground">/</span>
          AI Beauty Studio
        </p>
      </main>
      <AiStudioSection />
    </StorefrontShell>
  );
}
