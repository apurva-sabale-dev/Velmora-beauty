"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Check, Lock, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { StorefrontShell } from "@/components/storefront-shell";
import { Button } from "@/components/ui/button";
import { promoLabel, useStore, type PublicCustomer } from "@/context/store";
import { formatPrice, type MockOrder, type PaymentMethod } from "@/data/products";
import { payWithRazorpay } from "@/lib/razorpay-checkout";

export default function CheckoutPage() {
  return (
    <StorefrontShell>
      <CheckoutFlow />
    </StorefrontShell>
  );
}

function CheckoutFlow() {
  const { cart, currentCustomer, hydrated } = useStore();

  if (!hydrated) return <section className="min-h-[60vh]" aria-busy="true" />;

  return (
    <section className="mx-auto max-w-[980px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <p className="eyebrow">Checkout</p>
      <h1 className="font-display mt-3 text-4xl sm:text-5xl">A lovely choice.</h1>
      {currentCustomer ? (
        <CheckoutForm key={currentCustomer.id} customerAccount={currentCustomer} />
      ) : !cart.length ? (
        <EmptyBag />
      ) : (
        <div className="mt-10 grid gap-8 md:grid-cols-[0.9fr_1.1fr]">
          <div className="border border-border p-7">
            <p className="eyebrow inline-flex items-center gap-2">
              <Lock className="size-3" /> Members checkout
            </p>
            <h2 className="font-display mt-2 text-3xl">Sign in to place your order</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Browsing and saving are open to everyone. Orders are completed by signed-in members, so we can
              confirm delivery, keep your order history, and add Velmora Glow Points to every purchase.
            </p>
          </div>
          <div className="border border-border p-7">
            <AuthForm onSuccess={() => undefined} />
          </div>
        </div>
      )}
    </section>
  );
}

function EmptyBag() {
  return (
    <div className="mt-12 border border-border p-8">
      <p className="font-display text-3xl">Your bag is waiting.</p>
      <p className="mt-2 text-sm text-muted-foreground">Add something you love, then return here.</p>
      <Link href="/shop" className="mt-6 inline-flex h-11 items-center bg-primary px-5 text-xs uppercase tracking-[0.12em] text-primary-foreground">
        Continue shopping
      </Link>
    </div>
  );
}

function CheckoutForm({ customerAccount }: { customerAccount: PublicCustomer }) {
  const { products, cart, placeOrder, clearCart, quoteOrder, promos } = useStore();
  const [step, setStep] = useState<"shipping" | "payment" | "done">("shipping");
  const [customer, setCustomer] = useState(customerAccount.name);
  const [phone, setPhone] = useState(customerAccount.phone);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState(customerAccount.city);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [promoInput, setPromoInput] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [order, setOrder] = useState<MockOrder | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [unpaidTestOrder, setUnpaidTestOrder] = useState(false);

  const lines = cart.flatMap((entry) => {
    const product = products.find((item) => item.id === entry.productId);
    return product ? [{ product, quantity: entry.quantity, variant: entry.variant }] : [];
  });
  const promoCode = promoInput.trim().toUpperCase();
  const promoMatch = promos.find((promo) => promo.code === promoCode);
  const appliedPromo = promoMatch?.active ? promoCode : "";
  const quote = quoteOrder(appliedPromo, usePoints);
  const promoMessage = !promoCode
    ? "Try VELMORA15 for 15% off or GLOW100 for ₹100 off."
    : !promoMatch
      ? "We couldn’t find that code."
      : !promoMatch.active
        ? `${promoCode} is paused right now.`
        : `${promoCode} applied: ${promoLabel(promoMatch)}, you save ${formatPrice(quote.promoDiscount)}.`;

  const continueShipping = (event: FormEvent) => {
    event.preventDefault();
    if (!customer.trim() || !phone.trim() || !address.trim() || !city.trim()) return;
    setStep("payment");
  };

  const place = async (event: FormEvent) => {
    event.preventDefault();
    if (paying) return;
    setPaymentError("");
    let paymentId: string | undefined;
    let unpaid = false;

    if (paymentMethod === "UPI") {
      setPaying(true);
      const outcome = await payWithRazorpay({
        amount: quote.total,
        name: customer.trim(),
        email: customerAccount.email,
        phone: phone.trim(),
      });
      setPaying(false);
      if (outcome.status === "cancelled") return;
      if (outcome.status === "failed") {
        setPaymentError(outcome.message);
        return;
      }
      if (outcome.status === "paid") paymentId = outcome.paymentId;
      else unpaid = true;
    }

    const placed = placeOrder({ customer, phone, address, city, paymentMethod, paymentId, promoCode: appliedPromo, usePoints });
    if (placed) {
      setUnpaidTestOrder(unpaid);
      setOrder(placed);
      setStep("done");
    }
  };

  if (!lines.length && step !== "done") return <EmptyBag />;

  return (
    <>
      <ol className="mt-6 flex gap-4 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        <li className={step === "shipping" ? "text-foreground" : ""}>01 Shipping</li>
        <li className={step === "payment" ? "text-foreground" : ""}>02 Payment</li>
        <li className={step === "done" ? "text-foreground" : ""}>03 Confirmation</li>
      </ol>

      {step === "done" && order ? (
        <div className="mt-12 border border-border p-8">
          <span className="inline-flex size-10 items-center justify-center border border-primary text-primary">
            <Check className="size-4" />
          </span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">That’s a lovely choice.</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {order.id} is live in Admin → Orders. {order.paymentMethod} · {formatPrice(order.total)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {order.customer} · {order.address}, {order.city}
          </p>
          {order.paymentId && (
            <p className="mt-2 text-xs text-muted-foreground">Paid via Razorpay (test mode) · {order.paymentId}</p>
          )}
          {unpaidTestOrder && (
            <p className="mt-2 text-xs text-muted-foreground">
              Test order: Razorpay keys aren’t configured yet, so no payment was taken.
            </p>
          )}
          <p className="mt-4 inline-flex items-center gap-2 bg-secondary/60 px-3 py-2 text-sm">
            <Sparkles className="size-4 text-primary" /> +{order.pointsEarned ?? 0} Glow Points earned · balance{" "}
            {customerAccount.glowPoints} pts
          </p>
          <div>
            <Button
              variant="outline"
              className="mt-6 rounded-none"
              onClick={() => {
                clearCart();
                setStep("shipping");
              }}
            >
              Back to the edit
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
          {step === "shipping" ? (
            <form onSubmit={continueShipping} className="space-y-4">
              <p className="text-xs text-muted-foreground">
                Signed in as <strong className="text-foreground">{customerAccount.email}</strong> · details filled from your account
              </p>
              <Field label="Customer name" value={customer} onChange={setCustomer} placeholder="e.g. Ananya Mehta" />
              <Field label="Phone" value={phone} onChange={setPhone} placeholder="e.g. 98765 43210" />
              <label className="block text-xs uppercase tracking-[0.12em] text-muted-foreground">
                Delivery address
                <textarea
                  required
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Flat / street / landmark"
                  className="mt-2 min-h-[88px] w-full border border-border bg-transparent px-3 py-2 text-sm normal-case tracking-normal text-foreground outline-none"
                />
              </label>
              <Field label="City" value={city} onChange={setCity} placeholder="e.g. Mumbai" />
              <Button type="submit" className="h-12 w-full rounded-none text-xs uppercase tracking-[0.12em]">
                Continue to payment
              </Button>
            </form>
          ) : (
            <form onSubmit={place} className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Delivering to {customer.trim()}, {city.trim()}
              </p>
              <fieldset>
                <legend className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Payment</legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(["UPI", "Cash on Delivery"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`border px-3 py-3 text-left text-xs uppercase tracking-[0.08em] ${
                        paymentMethod === method
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Promo code</p>
                <div className="mt-2 flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                    placeholder="VELMORA15"
                    aria-label="Promo code"
                    className="h-11 flex-1 border border-border bg-transparent px-3 text-sm tracking-[0.08em] outline-none"
                  />
                  {promoInput && (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-none text-xs uppercase tracking-[0.12em]"
                      onClick={() => setPromoInput("")}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <p className={`mt-2 text-xs ${appliedPromo ? "text-primary" : "text-muted-foreground"}`} aria-live="polite">
                  {promoMessage}
                </p>
              </div>
              <label className="flex cursor-pointer items-start gap-3 border border-border p-4">
                <input
                  type="checkbox"
                  checked={usePoints}
                  disabled={customerAccount.glowPoints <= 0}
                  onChange={(event) => setUsePoints(event.target.checked)}
                  className="mt-1 accent-[var(--primary)]"
                />
                <span className="text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Sparkles className="size-3.5 text-primary" /> Use my Velmora Glow Points
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    You have {customerAccount.glowPoints} pts · 1 pt = ₹1 · up to half of your order
                  </span>
                </span>
              </label>
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="h-12 flex-1 rounded-none" onClick={() => setStep("shipping")}>
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={paying}
                  className="h-12 flex-[2] rounded-none text-xs uppercase tracking-[0.12em]"
                >
                  {paying
                    ? "Opening secure payment…"
                    : paymentMethod === "UPI"
                      ? `Pay securely · ${formatPrice(quote.total)}`
                      : `Place order · ${formatPrice(quote.total)}`}
                </Button>
              </div>
              {paymentMethod === "UPI" && (
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="size-3" /> UPI, cards and netbanking via Razorpay · Test Mode
                </p>
              )}
              {paymentError && (
                <p className="text-sm text-destructive" role="alert">
                  {paymentError}
                </p>
              )}
            </form>
          )}
          <aside className="h-fit border border-border p-5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Order summary</p>
            <ul className="mt-4 space-y-3 text-sm">
              {lines.map(({ product, quantity, variant }) => (
                <li key={product.id} className="flex justify-between gap-3">
                  <span>
                    {product.name}
                    {variant ? ` (${variant})` : ""} × {quantity}
                  </span>
                  <span>{formatPrice(product.price * quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(quote.subtotal)}</span>
              </div>
              {quote.promoDiscount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>{quote.promo?.code}</span>
                  <span>−{formatPrice(quote.promoDiscount)}</span>
                </div>
              )}
              {quote.pointsUsed > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Glow Points</span>
                  <span>−{formatPrice(quote.pointsUsed)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2">
                <span>Total</span>
                <strong>{formatPrice(quote.total)}</strong>
              </div>
              <p className="text-xs text-muted-foreground">You’ll earn {quote.pointsEarned} Glow Points with this order.</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block text-xs uppercase tracking-[0.12em] text-muted-foreground">
      {label}
      <input
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 h-11 w-full border border-border bg-transparent px-3 text-sm normal-case tracking-normal text-foreground outline-none"
      />
    </label>
  );
}
