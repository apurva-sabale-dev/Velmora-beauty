"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { formatPrice, type Product } from "@/data/products";
import { useStore } from "@/context/store";

export function SearchOverlay({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (product: Product) => void;
}) {
  const { products } = useStore();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return products.slice(0, 8);
    return products
      .filter((product) =>
        `${product.name} ${product.category} ${product.type} ${product.description}`
          .toLowerCase()
          .includes(normalized),
      )
      .slice(0, 12);
  }, [products, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-[oklch(15%_0.02_350_/_0.5)] px-4 pb-10 pt-[12vh]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        className="w-full max-w-[560px] border border-border bg-background shadow-[0_28px_70px_oklch(25%_0.04_350_/_0.2)]"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products or categories…"
            aria-label="Live product search"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            aria-label="Close search"
            className="inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="max-h-[min(58vh,420px)] overflow-y-auto">
          {results.length ? (
            <ul className="divide-y divide-border/70" role="listbox">
              {results.map((product) => {
                const isDataImage = product.image.startsWith("data:");
                return (
                  <li key={product.id}>
                    <button
                      type="button"
                      role="option"
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/55"
                      onClick={() => {
                        onSelect(product);
                        onClose();
                      }}
                    >
                      <span className="relative size-14 shrink-0 overflow-hidden bg-secondary">
                        <Image
                          src={product.image}
                          alt=""
                          width={112}
                          height={112}
                          unoptimized={isDataImage}
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                          {product.category}
                        </span>
                        <span className="mt-0.5 block truncate font-display text-lg leading-tight">
                          {product.name}
                        </span>
                        <span className="mt-1 block text-sm text-primary">{formatPrice(product.price)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-5 py-12 text-center">
              <p className="font-display text-2xl">Nothing matches just yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">Try another name or category.</p>
            </div>
          )}
        </div>

        <p className="border-t border-border px-4 py-2.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {query.trim() ? `${results.length} matches` : "Showing featured picks"} · Esc to close
        </p>
      </div>
    </div>
  );
}
