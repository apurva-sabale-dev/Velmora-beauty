"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Check, CircleX, MapPin, Package, PackageCheck, ReceiptText, Sparkles, Truck } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { OrderReceiptModal } from "@/components/order-receipt-modal";
import { StorefrontShell } from "@/components/storefront-shell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { GLOW } from "@/data/audience";
import { formatPrice, type MockOrder } from "@/data/products";

const STEPS: { status: MockOrder["status"]; label: string; note: string; icon: typeof Check }[] = [
  { status: "Pending", label: "Order placed", note: "We’ve received your order", icon: Check },
  { status: "Packed", label: "Packed", note: "Wrapped with care in our studio", icon: Package },
  { status: "Shipped", label: "Shipped", note: "On its way to you", icon: Truck },
  { status: "Delivered", label: "Delivered", note: "Enjoy your ritual", icon: PackageCheck },
];

export default function AccountPage() {
  return (
    <StorefrontShell>
      <Account />
    </StorefrontShell>
  );
}

function Account() {
  const { currentCustomer, orders, logout, hydrated } = useStore();
  const [receipt, setReceipt] = useState<MockOrder | null>(null);
  const closeReceipt = useCallback(() => setReceipt(null), []);

  if (!hydrated) return <section className="min-h-[60vh]" aria-busy="true" />;

  if (!currentCustomer) {
    return (
      <section className="mx-auto grid max-w-[980px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-20">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="font-display mt-3 text-4xl leading-none sm:text-5xl">Sign in to see your orders.</h1>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Track every delivery step by step and see the Velmora Glow Points you’ve earned.
          </p>
        </div>
        <div className="border border-border p-7">
          <AuthForm onSuccess={() => undefined} />
        </div>
      </section>
    );
  }

  const mine = orders
    .filter((order) => order.customerId === currentCustomer.id || order.email === currentCustomer.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  const spent = mine.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0);
  const earned = mine.reduce((sum, order) => sum + (order.pointsEarned ?? 0), 0);
  const redeemed = mine.reduce((sum, order) => sum + (order.pointsUsed ?? 0), 0);

  return (
    <section className="mx-auto max-w-[1080px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <p className="eyebrow">Your account</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl leading-none sm:text-5xl">Hello, {currentCustomer.name.split(" ")[0]}.</h1>
        <Button variant="outline" className="h-10 rounded-none text-xs uppercase tracking-[0.12em]" onClick={logout}>
          Sign out
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-border p-6">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Profile</p>
          <p className="font-display mt-3 text-2xl">{currentCustomer.name}</p>
          <p className="mt-2 text-sm text-muted-foreground">{currentCustomer.email}</p>
          <p className="text-sm text-muted-foreground">{currentCustomer.phone}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm">
            <MapPin className="size-3.5 text-primary" /> {currentCustomer.city}
          </p>
          <p className="mt-3 text-[11px] text-muted-foreground">Member since {currentCustomer.createdAt}</p>
        </div>
        <div className="border border-primary/40 bg-secondary/40 p-6">
          <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" /> Velmora Glow Points
          </p>
          <p className="font-display mt-3 text-5xl">{currentCustomer.glowPoints}</p>
          <p className="mt-2 text-sm">Worth {formatPrice(currentCustomer.glowPoints)} on your next order</p>
          <p className="mt-3 text-[11px] text-muted-foreground">
            {GLOW.welcomeBonus} welcome bonus + {earned} earned{redeemed ? ` − ${redeemed} redeemed` : ""} · 5% back on every
            purchase
          </p>
        </div>
        <div className="border border-border p-6">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Your ritual so far</p>
          <p className="font-display mt-3 text-5xl">{mine.length}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {mine.length === 1 ? "order" : "orders"} · {formatPrice(spent)} total
          </p>
          <Link href="/shop" className="mt-4 inline-flex h-10 items-center bg-primary px-4 text-[11px] uppercase tracking-[0.12em] text-primary-foreground">
            Continue shopping
          </Link>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl sm:text-4xl">Order tracker</h2>
        <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          Live: updates the moment our studio changes your order status
        </p>
      </div>

      {mine.length ? (
        <ul className="mt-6 space-y-5">
          {mine.map((order) => (
            <OrderTracker key={order.id} order={order} onReceipt={() => setReceipt(order)} />
          ))}
        </ul>
      ) : (
        <div className="mt-6 border border-border p-8">
          <p className="font-display text-2xl">No orders yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">Your first order will appear here with live tracking.</p>
        </div>
      )}
      <OrderReceiptModal order={receipt} onClose={closeReceipt} />
    </section>
  );
}

function OrderTracker({ order, onReceipt }: { order: MockOrder; onReceipt: () => void }) {
  const cancelled = order.status === "Cancelled";
  const current = STEPS.findIndex((step) => step.status === order.status);

  return (
    <li className="border border-border p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl">{order.id}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Placed {order.createdAt} · {order.paymentMethod ?? "Demo"} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-medium">{formatPrice(order.total)}</p>
          {Boolean(order.pointsEarned) && <p className="text-[11px] text-primary">+{order.pointsEarned} Glow Points</p>}
          <button
            type="button"
            onClick={onReceipt}
            className="mt-2 inline-flex h-9 items-center gap-1.5 border border-foreground/25 px-3 text-[10px] uppercase tracking-[0.12em] transition-colors hover:border-primary hover:text-primary"
          >
            <ReceiptText className="size-3.5" /> View receipt
          </button>
        </div>
      </div>

      {cancelled ? (
        <p className="mt-6 inline-flex items-center gap-2 border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-900">
          <CircleX className="size-4" /> This order was cancelled.
        </p>
      ) : (
        <ol className="mt-7 grid grid-cols-4" aria-label={`Tracking for ${order.id}`}>
          {STEPS.map((step, index) => {
            const done = index <= current;
            const Icon = step.icon;
            return (
              <li key={step.status} className="relative flex flex-col items-center text-center" aria-current={index === current ? "step" : undefined}>
                {index > 0 && (
                  <span
                    className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 transition-colors duration-500 ${
                      index <= current ? "bg-primary" : "bg-border"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-[1] inline-flex size-8 items-center justify-center rounded-full border transition-colors duration-500 ${
                    done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"
                  } ${index === current ? "ring-4 ring-primary/15" : ""}`}
                >
                  <Icon className="size-3.5" />
                </span>
                <span className={`mt-2 text-[10px] uppercase leading-tight tracking-[0.06em] sm:text-[11px] sm:tracking-[0.1em] ${done ? "text-foreground" : "text-muted-foreground"}`}>
                  {step.label}
                </span>
                <span className="mt-0.5 hidden text-[11px] text-muted-foreground sm:block">{step.note}</span>
              </li>
            );
          })}
        </ol>
      )}

      <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
        {order.items.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}
        {order.city ? ` · Delivering to ${order.city}` : ""}
      </p>
    </li>
  );
}
