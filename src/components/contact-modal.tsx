"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, Mail, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ContactModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const resetForm = () => {
    setSent(false);
    setName("");
    setEmail("");
    setMessage("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    window.setTimeout(() => handleClose(), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[oklch(15%_0.02_350_/_0.48)] px-4"
      role="presentation"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-concierge-title"
        className="relative w-full max-w-[480px] border border-border bg-background p-6 shadow-[0_24px_60px_oklch(25%_0.04_350_/_0.18)] md:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close contact form"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
          onClick={handleClose}
        >
          <X className="size-4" />
        </button>

        <p className="eyebrow">VELMORA Concierge</p>
        <h2 id="contact-concierge-title" className="font-display mt-3 text-3xl leading-none">
          Get in <em className="italic text-primary">touch.</em>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          A quick note for shade help, orders, or everyday beauty questions — we reply with care.
        </p>

        <div className="mt-5 space-y-2 border-y border-border/70 py-4 text-sm text-muted-foreground">
          <p className="inline-flex items-center gap-2">
            <Mail className="size-3.5 text-primary" />
            <a href="mailto:care@velmora.in" className="hover:text-primary">
              care@velmora.in
            </a>
          </p>
          <p className="inline-flex items-center gap-2">
            <MapPin className="size-3.5 text-primary" />
            Pune, India
          </p>
        </div>

        {sent ? (
          <div
            className="mt-6 flex items-start gap-3 border border-primary/25 bg-secondary/50 p-4 text-sm"
            role="status"
          >
            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">Message received.</p>
              <p className="mt-1 text-muted-foreground">
                Thank you, {name.trim()}. Our concierge will write back to {email.trim()} shortly.
              </p>
            </div>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label className="block text-xs uppercase tracking-[0.12em] text-muted-foreground">
              Name
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1.5 h-11 w-full border-b border-input bg-transparent text-sm text-foreground outline-none"
                placeholder="Your name"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.12em] text-muted-foreground">
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 h-11 w-full border-b border-input bg-transparent text-sm text-foreground outline-none"
                placeholder="you@email.com"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.12em] text-muted-foreground">
              Message
              <textarea
                required
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={4}
                className="mt-1.5 w-full resize-none border-b border-input bg-transparent py-2 text-sm text-foreground outline-none"
                placeholder="How can we help?"
              />
            </label>
            <Button type="submit" className="mt-2 h-11 w-full rounded-none text-xs uppercase tracking-[0.14em]">
              Send inquiry
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
