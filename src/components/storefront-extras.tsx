"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, PackageSearch, Sparkles, Truck, Undo2, X } from "lucide-react";
import { ContactModal } from "@/components/contact-modal";
import { useStore } from "@/context/store";

const FIRST_TOAST_MS = 8000;
const TOAST_EVERY_MS = 25000;
const TOAST_VISIBLE_MS = 6500;
const DISMISS_KEY = "velmora-social-proof-dismissed";

export function SocialProofToast() {
  const { orders, products } = useStore();
  const [index, setIndex] = useState(-1);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const moments = useMemo(
    () =>
      orders
        .filter((order) => order.status !== "Cancelled" && order.city && order.items.length)
        .slice(0, 14)
        .map((order) => {
          const item = order.items[0];
          return {
            id: order.id,
            name: order.customer.split(" ")[0],
            city: order.city as string,
            productName: item.name.replace(/\s*\(.*\)$/, ""),
            image: products.find((product) => product.id === item.productId)?.image,
          };
        }),
    [orders, products],
  );

  useEffect(() => {
    if (window.sessionStorage.getItem(DISMISS_KEY) || !moments.length) return;
    let hideTimer: number | undefined;
    const show = () => {
      setIndex((current) => (current + 1) % moments.length);
      setVisible(true);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setVisible(false), TOAST_VISIBLE_MS);
    };
    const first = window.setTimeout(show, FIRST_TOAST_MS);
    const repeat = window.setInterval(show, TOAST_EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(repeat);
      window.clearTimeout(hideTimer);
    };
  }, [moments.length]);

  const moment = index >= 0 ? moments[index % Math.max(1, moments.length)] : null;
  if (dismissed || !moment) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-[55] flex max-w-[calc(100vw-6.5rem)] items-center gap-3 border border-border bg-background/95 py-2.5 pl-2.5 pr-9 shadow-[0_14px_40px_oklch(25%_0.04_350_/_0.14)] backdrop-blur-sm transition-all duration-500 sm:max-w-[340px] ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      {moment.image && !moment.image.startsWith("data:") && (
        <Image src={moment.image} alt="" width={44} height={44} className="size-11 shrink-0 object-cover" />
      )}
      <p className="text-xs leading-snug text-foreground">
        <strong className="font-medium">{moment.name}</strong> from {moment.city} just ordered{" "}
        <span className="font-display text-[13px] italic">{moment.productName}</span>
        <span className="mt-0.5 block text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Verified Velmora order</span>
      </p>
      <button
        type="button"
        aria-label="Dismiss order notifications"
        className="absolute right-1.5 top-1.5 inline-flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
        onClick={() => {
          window.sessionStorage.setItem(DISMISS_KEY, "1");
          setDismissed(true);
        }}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

const ANSWERS = {
  shipping: {
    icon: Truck,
    question: "When will my order arrive?",
    answer: "Orders over ₹499 ship free across India and usually arrive in 3–6 business days. Metro cities often get faster dispatch.",
  },
  returns: {
    icon: Undo2,
    question: "Can I return something?",
    answer: "Unopened products can be returned within 7 days of delivery. If anything arrives damaged, send a photo within 48 hours and we’ll replace it.",
  },
} as const;

export function ConciergeBubble() {
  const { currentCustomer } = useStore();
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<keyof typeof ANSWERS | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="fixed bottom-4 right-4 z-[56] flex flex-col items-end gap-3">
        {open && (
          <div
            id="velmora-concierge"
            role="dialog"
            aria-label="Velmora Concierge"
            className="w-[min(320px,calc(100vw-2rem))] border border-border bg-background shadow-[0_20px_50px_oklch(25%_0.04_350_/_0.18)]"
          >
            <div className="flex items-start justify-between gap-3 bg-primary px-5 py-4 text-primary-foreground">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] opacity-80">Velmora Concierge</p>
                <p className="font-display mt-1 text-xl leading-tight">
                  {currentCustomer ? `Hello, ${currentCustomer.name.split(" ")[0]}.` : "How may we help?"}
                </p>
              </div>
              <button type="button" aria-label="Close concierge" onClick={() => setOpen(false)} className="opacity-80 hover:opacity-100">
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-1.5 p-3">
              <ConciergeLink href="/account" icon={PackageSearch} label="Track my order" onNavigate={() => setOpen(false)} />
              <ConciergeLink href="/ai-studio" icon={Sparkles} label="Find my shade with AI" onNavigate={() => setOpen(false)} />
              {(Object.keys(ANSWERS) as (keyof typeof ANSWERS)[]).map((key) => {
                const Icon = ANSWERS[key].icon;
                const expanded = answer === key;
                return (
                  <div key={key}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setAnswer(expanded ? null : key)}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-secondary/60"
                    >
                      <Icon className="size-4 text-primary" /> {ANSWERS[key].question}
                    </button>
                    {expanded && <p className="px-3 pb-3 pl-10 text-xs leading-relaxed text-muted-foreground">{ANSWERS[key].answer}</p>}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setContactOpen(true);
                }}
                className="mt-1 flex h-10 w-full items-center justify-center gap-2 border border-border text-[11px] uppercase tracking-[0.12em] hover:bg-secondary/60"
              >
                Write to a beauty advisor <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          aria-label={open ? "Close Velmora Concierge" : "Open Velmora Concierge"}
          aria-expanded={open}
          aria-controls="velmora-concierge"
          onClick={() => setOpen((current) => !current)}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary pl-4 pr-5 text-[11px] uppercase tracking-[0.14em] text-primary-foreground shadow-[0_12px_30px_oklch(25%_0.04_350_/_0.25)] transition hover:-translate-y-0.5"
        >
          {open ? <X className="size-4" /> : <MessageCircle className="size-4" />}
          <span className="hidden sm:inline">Concierge</span>
        </button>
      </div>
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}

function ConciergeLink({
  href,
  icon: Icon,
  label,
  onNavigate,
}: {
  href: string;
  icon: typeof Sparkles;
  label: string;
  onNavigate: () => void;
}) {
  return (
    <Link href={href} onClick={onNavigate} className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-secondary/60">
      <Icon className="size-4 text-primary" /> {label}
    </Link>
  );
}
