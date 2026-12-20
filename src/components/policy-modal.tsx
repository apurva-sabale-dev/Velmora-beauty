"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { getPolicy, type PolicyKey } from "@/data/policies";

export function PolicyModal({
  policyKey,
  onClose,
}: {
  policyKey: PolicyKey | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!policyKey) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [policyKey, onClose]);

  if (!policyKey) return null;

  const policy = getPolicy(policyKey);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[oklch(15%_0.02_350_/_0.48)] px-4 py-8"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="policy-modal-title"
        className="relative max-h-[min(84vh,640px)] w-full max-w-[520px] overflow-y-auto border border-border bg-background p-6 shadow-[0_24px_60px_oklch(25%_0.04_350_/_0.18)] md:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close policy"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
          onClick={onClose}
        >
          <X className="size-4" />
        </button>

        <p className="eyebrow">{policy.eyebrow}</p>
        <h2 id="policy-modal-title" className="font-display mt-3 max-w-[90%] text-3xl leading-none">
          {policy.title}
        </h2>

        <div className="mt-7 space-y-6">
          {policy.sections.map((section) => (
            <section key={section.heading}>
              <h3 className="text-xs uppercase tracking-[0.14em] text-primary">{section.heading}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-8 border-t border-border/70 pt-4 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          VELMORA. · Updated for this showcase
        </p>
      </div>
    </div>
  );
}
