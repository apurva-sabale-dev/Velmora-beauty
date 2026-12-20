"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Instagram, Sparkles } from "lucide-react";
import { NEWSLETTER_CODE } from "@/context/store";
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
            <NewsletterSignup />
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState("");
  const [copied, setCopied] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) return setError("Please enter your email address.");
    if (!EMAIL_PATTERN.test(value)) return setError("That email doesn’t look quite right.");
    setError("");
    setJoined(value);
    setEmail("");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(NEWSLETTER_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (joined) {
    return (
      <div className="mt-7 max-w-[340px] border border-primary/35 bg-background/70 p-4" role="status" aria-live="polite">
        <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-primary">
          <Sparkles className="size-3.5" /> Welcome to the inner circle
        </p>
        <p className="font-display mt-2 text-xl leading-snug">Your 10% welcome gift is here.</p>
        <button
          type="button"
          onClick={copyCode}
          className="mt-3 inline-flex w-full items-center justify-between border border-dashed border-primary/60 bg-secondary/50 px-3 py-2.5 text-left"
          aria-label={`Copy code ${NEWSLETTER_CODE}`}
        >
          <span className="text-sm font-semibold tracking-[0.2em]">{NEWSLETTER_CODE}</span>
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-primary">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
          </span>
        </button>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Use it at checkout. Journal notes will arrive at <span className="text-foreground">{joined}</span>.
        </p>
      </div>
    );
  }

  return (
    <form className="mt-7 max-w-[340px]" onSubmit={submit} noValidate>
      <label htmlFor="footer-newsletter" className="footer-heading block">
        Join the ritual
      </label>
      <p className="footer-note -mt-1">Journal notes, early launches and 10% off your first order.</p>
      <div className="newsletter-form mt-3 flex h-11 border border-foreground/25 bg-background/70 transition-colors">
        <input
          id="footer-newsletter"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError("");
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "footer-newsletter-error" : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 bg-primary px-4 text-[10px] uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
        >
          Join <ArrowRight className="size-3.5" />
        </button>
      </div>
      {error && (
        <p id="footer-newsletter-error" className="mt-2 text-xs text-[#B4233C]" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
