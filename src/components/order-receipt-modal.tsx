"use client";

import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type MockOrder } from "@/data/products";

const GST_RATE = 0.18;

export function OrderReceiptModal({ order, onClose }: { order: MockOrder | null; onClose: () => void }) {
  useEffect(() => {
    if (!order) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [order, onClose]);

  if (!order) return null;

  const itemsTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = order.subtotal ?? itemsTotal;
  const promo = order.promoDiscount ?? 0;
  const points = order.pointsUsed ?? 0;
  const shipping = Math.max(0, order.total - (subtotal - promo - points));
  const taxable = Math.round(order.total / (1 + GST_RATE));
  const gst = order.total - taxable;

  return (
    <div
      className="receipt-overlay fixed inset-0 z-[80] flex items-end justify-center bg-[oklch(25%_0.04_350_/_0.45)] backdrop-blur-[2px] sm:items-center sm:px-4"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        className="receipt-sheet relative max-h-[90dvh] w-full max-w-[560px] overflow-y-auto border border-border bg-background p-5 shadow-[0_24px_60px_oklch(25%_0.04_350_/_0.22)] sm:p-8"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close receipt"
          onClick={onClose}
          className="receipt-actions absolute right-4 top-4 inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="brand-wordmark text-xl">
              VELMORA<span className="brand-period">.</span>
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">Everyday beauty, beautifully you.</p>
          </div>
          <div className="pr-8 text-right sm:pr-10">
            <p className="text-[10px] uppercase tracking-[0.18em] text-primary">Tax invoice</p>
            <h2 id="receipt-title" className="font-display mt-1 text-2xl leading-none">
              {order.id}
            </h2>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Billed to</dt>
            <dd className="mt-1 font-medium">{order.customer}</dd>
            <dd className="text-xs text-muted-foreground">{order.email}</dd>
          </div>
          <div className="text-right">
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Invoice date</dt>
            <dd className="mt-1">{order.createdAt}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">City</dt>
            <dd className="mt-1">{order.city || "Not provided"}</dd>
          </div>
          <div className="text-right">
            <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Payment</dt>
            <dd className="mt-1">{order.paymentMethod ?? "Demo"}</dd>
            {order.paymentId && <dd className="break-all text-[11px] text-muted-foreground">{order.paymentId}</dd>}
          </div>
        </dl>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-y border-border text-left text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <th className="py-2.5 font-medium">Item</th>
              <th className="py-2.5 text-center font-medium">Qty</th>
              <th className="hidden py-2.5 text-right font-medium sm:table-cell">Price</th>
              <th className="py-2.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={`${item.productId}-${item.name}`} className="border-b border-border/60 align-top">
                <td className="py-3 pr-2">{item.name}</td>
                <td className="py-3 text-center tabular-nums">{item.quantity}</td>
                <td className="hidden py-3 text-right tabular-nums sm:table-cell">{formatPrice(item.price)}</td>
                <td className="py-3 text-right tabular-nums">{formatPrice(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-4 ml-auto max-w-[280px] space-y-1.5 text-sm">
          <ReceiptRow label="Subtotal" value={formatPrice(subtotal)} />
          {promo > 0 && (
            <ReceiptRow label={`Discount${order.promoCode ? ` (${order.promoCode})` : ""}`} value={`− ${formatPrice(promo)}`} accent />
          )}
          {points > 0 && <ReceiptRow label="Glow Points" value={`− ${formatPrice(points)}`} accent />}
          <ReceiptRow label="Shipping" value={shipping > 0 ? formatPrice(shipping) : "Free"} />
          <div className="flex items-baseline justify-between border-t border-border pt-2.5">
            <dt className="text-[11px] uppercase tracking-[0.14em]">Total paid</dt>
            <dd className="font-display text-2xl tabular-nums">{formatPrice(order.total)}</dd>
          </div>
          <p className="pt-1 text-right text-[11px] text-muted-foreground">
            Incl. GST 18%: {formatPrice(gst)} on taxable value {formatPrice(taxable)}
          </p>
        </dl>

        <p className="mt-6 border-t border-border pt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
          Thank you for choosing VELMORA. This is a computer-generated invoice and needs no signature.
          {order.status === "Cancelled" ? " This order was cancelled." : ""}
        </p>

        <div className="receipt-actions mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" className="h-11 w-full rounded-none text-xs uppercase tracking-[0.12em] sm:w-auto" onClick={onClose}>
            Close
          </Button>
          <Button className="h-11 w-full rounded-none text-xs uppercase tracking-[0.12em] sm:w-auto" onClick={() => window.print()}>
            <Printer className="size-4" /> Print / Save PDF
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={`tabular-nums ${accent ? "text-primary" : ""}`}>{value}</dd>
    </div>
  );
}
