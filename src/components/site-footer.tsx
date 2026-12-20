"use client";

import { useState } from "react";
import Link from "next/link";
import { Instagram } from "lucide-react";
import { categories } from "@/data/products";
import { policyDocs, type PolicyKey } from "@/data/policies";
import { ContactModal } from "@/components/contact-modal";
import { PolicyModal } from "@/components/policy-modal";

export function SiteFooter() {
  const [contactOpen, setContactOpen] = useState(false);
  const [policyKey, setPolicyKey] = useState<PolicyKey | null>(null);

  return (
    <>
      <footer className="site-footer px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto grid max-w-[1380px] gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-12">
          <div>
            <Link href="/" className="brand-wordmark text-[26px]">
              VELMORA<span className="brand-period">.</span>
            </Link>
            <p className="mt-4 max-w-[260px] text-[0.95rem] leading-7 text-muted-foreground">
              Everyday beauty.
              <br />
              Beautifully you.
            </p>
            <p className="footer-note mt-4">
              Thoughtful essentials for every shade, every style, and every ordinary day made a little softer.
            </p>
            <a
              className="footer-social mt-6 inline-flex items-center gap-2"
              href="https://www.instagram.com/"
              aria-label="VELMORA on Instagram"
              target="_blank"
              rel="noreferrer"
            >
              <Instagram className="size-4" /> Instagram
            </a>
          </div>

          <div>
            <p className="footer-heading">Come explore</p>
            {categories.map((category) => (
              <Link className="footer-link" href={`/${category.name.toLowerCase()}`} key={category.name}>
                {category.name}
              </Link>
            ))}
            <Link className="footer-link" href="/shop">
              Shop all
            </Link>
          </div>

          <div>
            <p className="footer-heading">A little help</p>
            <Link className="footer-link" href="/journal">
              The Journal
            </Link>
            <Link className="footer-link" href="/ai-studio">
              AI Beauty Studio
            </Link>
            <button className="footer-link" type="button" onClick={() => setContactOpen(true)}>
              Get in touch
            </button>
            <Link className="footer-link" href="/admin">
              Admin
            </Link>
            <p className="footer-note mt-6">Made with care, for the everyday. Shipping is on us over ₹499.</p>
          </div>
        </div>

        <div className="footer-bottom mx-auto mt-11 flex max-w-[1380px] flex-col justify-between gap-3 pt-5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:flex-row sm:items-center">
          <span>© 2026 VELMORA. Made to feel like you.</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {policyDocs.map((policy) => (
              <button
                key={policy.key}
                type="button"
                className="hover:text-foreground"
                onClick={() => setPolicyKey(policy.key)}
              >
                {policy.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <PolicyModal policyKey={policyKey} onClose={() => setPolicyKey(null)} />
    </>
  );
}
