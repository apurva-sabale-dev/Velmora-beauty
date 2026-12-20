"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Heart, Minus, Plus, Truck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type PaymentMethod, type Product } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD, useStore } from "@/context/store";

export function SidePanel({ onBrowse }: { onBrowse: () => void }) {
  const {
    products,
    cart,
    wishlist,
    panel,
    checkoutDone,
    checkoutStep,
    setPanel,
    setCheckoutDone,
    setCheckoutStep,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    placeOrder,
    currentCustomer,
    openAuth,
  } = useStore();

  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");

  if (!panel) return null;

  const cartProducts = cart.flatMap((entry) => {
    const product = products.find((item) => item.id === entry.productId);
    return product ? [{ product, quantity: entry.quantity, variant: entry.variant }] : [];
  });
  const cartTotal = cartProducts.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const wishlistProducts = wishlist
    .map((id) => products.find((item) => item.id === id))
    .filter((product): product is Product => Boolean(product));

  const resetCheckoutForm = () => {
    setCustomer("");
    setPhone("");
    setAddress("");
    setCity("");
    setPaymentMethod("UPI");
  };

  const submitCheckout = (event: FormEvent) => {
    event.preventDefault();
    if (!currentCustomer) {
      openAuth("checkout");
      return;
    }
    if (!customer.trim() || !phone.trim() || !address.trim() || !city.trim()) return;
    const order = placeOrder({
      customer,
      phone,
      address,
      city,
      paymentMethod,
    });
    if (order) resetCheckoutForm();
  };

  return (
    <div
      className="panel-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setCheckoutStep("bag");
          setPanel(null);
        }
      }}
    >
      <aside
        className="side-panel"
        role="dialog"
        aria-modal="true"
        aria-label={panel === "cart" ? "Your shopping bag" : "Your wishlist"}
      >
        <div className="panel-header">
          <div>
            <p className="eyebrow">A little VELMORA moment</p>
            <h2>
              {panel === "cart"
                ? checkoutDone
                  ? "All set"
                  : checkoutStep === "details"
                    ? "Checkout"
                    : "Your bag"
                : "Your saved things"}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close panel"
            onClick={() => {
              setCheckoutStep("bag");
              setPanel(null);
            }}
          >
            <X />
          </Button>
        </div>

        {panel === "cart" && checkoutDone ? (
          <div className="panel-empty">
            <span className="panel-empty-icon">
              <Check />
            </span>
            <h3>That’s a lovely choice.</h3>
            <p>Your demo order is all set and now appears in Admin → Orders.</p>
            <Button
              variant="outline"
              className="mt-5 rounded-none"
              onClick={() => {
                setCheckoutDone(false);
                setCheckoutStep("bag");
                clearCart();
                setPanel(null);
              }}
            >
              Back to browsing
            </Button>
          </div>
        ) : panel === "cart" && checkoutStep === "details" ? (
          <form onSubmit={submitCheckout} className="flex min-h-0 flex-1 flex-col">
            <div className="panel-items space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                Delivery & payment · Subtotal <strong className="text-foreground">{formatPrice(cartTotal)}</strong>
              </p>
              <label className="block text-xs text-muted-foreground">
                Customer Name
                <input
                  className="mt-1 h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none"
                  value={customer}
                  onChange={(event) => setCustomer(event.target.value)}
                  placeholder="e.g. Ananya Mehta"
                  required
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Phone
                <input
                  className="mt-1 h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="e.g. 98765 43210"
                  required
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Delivery Address
                <textarea
                  className="mt-1 min-h-[72px] w-full border border-border bg-background px-3 py-2 text-sm text-foreground outline-none"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Flat / street / landmark"
                  required
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                City
                <input
                  className="mt-1 h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="e.g. Mumbai"
                  required
                />
              </label>
              <fieldset>
                <legend className="text-xs text-muted-foreground">Payment Method</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["UPI", "Cash on Delivery"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`border px-3 py-2.5 text-left text-xs uppercase tracking-[0.08em] ${
                        paymentMethod === method
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-secondary/40 text-muted-foreground"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="panel-bottom space-y-2">
              <Button type="submit" className="h-12 w-full rounded-none text-xs uppercase tracking-[0.12em]">
                Place demo order <ArrowRight />
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full rounded-none text-xs uppercase tracking-[0.1em]"
                onClick={() => setCheckoutStep("bag")}
              >
                Back to bag
              </Button>
            </div>
          </form>
        ) : panel === "cart" ? (
          cartProducts.length ? (
            <>
              <ShippingMeter subtotal={cartTotal} />
              <div className="panel-items">
                {cartProducts.map(({ product, quantity, variant }) => (
                  <div className="panel-item" key={product.id}>
                    <Image src={product.image} alt={product.name} width={1024} height={1024} />
                    <div className="min-w-0 flex-1">
                      <p className="panel-item-category">{product.category}</p>
                      <h3>{product.name}</h3>
                      {variant && <p className="text-[11px] text-muted-foreground">{variant}</p>}
                      <p className="panel-item-price">{formatPrice(product.price)}</p>
                      <div className="quantity-stepper">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() => changeQuantity(product.id, -1)}
                        >
                          <Minus className="size-3.5" />
                        </Button>
                        <span>{quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Increase ${product.name} quantity`}
                          onClick={() => changeQuantity(product.id, 1)}
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => removeFromCart(product.id)}
                    >
                      <X />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="panel-bottom">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {cartTotal >= FREE_SHIPPING_THRESHOLD ? "Delivery is on us." : "A complimentary delivery on orders over ₹499."}
                </p>
                <Link
                  href="/checkout"
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 bg-primary text-xs uppercase tracking-[0.12em] text-primary-foreground"
                  onClick={(event) => {
                    setPanel(null);
                    if (!currentCustomer) {
                      event.preventDefault();
                      openAuth("checkout");
                    }
                  }}
                >
                  Continue to checkout <ArrowRight className="size-4" />
                </Link>
                {!currentCustomer && (
                  <p className="mt-2 text-center text-[11px] text-muted-foreground">Sign in or create an account to place your order.</p>
                )}
              </div>
            </>
          ) : (
            <EmptyPanel
              title="A little something belongs here."
              body="Find something you love and it’ll be waiting for you."
              onBrowse={() => {
                setPanel(null);
                onBrowse();
              }}
            />
          )
        ) : wishlistProducts.length ? (
          <>
            <div className="panel-items">
              {wishlistProducts.map((product) => (
                <div className="panel-item" key={product.id}>
                  <Image src={product.image} alt={product.name} width={1024} height={1024} />
                  <div className="min-w-0 flex-1">
                    <p className="panel-item-category">{product.category}</p>
                    <h3>{product.name}</h3>
                    <p className="panel-item-price">{formatPrice(product.price)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-none"
                        onClick={() => {
                          addToCart(product);
                          toggleWishlist(product.id);
                        }}
                      >
                        + Move to Bag
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-none px-2 text-xs text-muted-foreground"
                        onClick={() => toggleWishlist(product.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="panel-bottom">
              <Button
                className="h-12 w-full rounded-none text-xs uppercase tracking-[0.12em]"
                onClick={() => {
                  setCheckoutStep("bag");
                  setPanel("cart");
                }}
              >
                Go to your bag <ArrowRight />
              </Button>
            </div>
          </>
        ) : (
          <EmptyPanel
            title="Save the things that feel like you."
            body="Tap the little heart on anything you love."
            onBrowse={() => {
              setPanel(null);
              onBrowse();
            }}
          />
        )}
      </aside>
    </div>
  );
}

function ShippingMeter({ subtotal }: { subtotal: number }) {
  const unlocked = subtotal >= FREE_SHIPPING_THRESHOLD;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  return (
    <div className="border-b border-border py-4" aria-live="polite">
      <p className="flex items-center gap-2 text-xs text-foreground">
        <Truck className="size-4 text-primary" aria-hidden="true" />
        {unlocked ? (
          <span>
            You’ve unlocked <strong>FREE Luxury Delivery!</strong>
          </span>
        ) : (
          <span>
            Add <strong>{formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)}</strong> more for FREE Delivery
          </span>
        )}
      </p>
      <div
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FREE_SHIPPING_THRESHOLD}
        aria-valuenow={Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}
        aria-label="Progress toward free delivery"
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function EmptyPanel({ title, body, onBrowse }: { title: string; body: string; onBrowse: () => void }) {
  return (
    <div className="panel-empty">
      <span className="panel-empty-icon">
        <Heart />
      </span>
      <h3>{title}</h3>
      <p>{body}</p>
      <Button variant="outline" className="mt-5 rounded-none" onClick={onBrowse}>
        Find your favourites <ArrowRight />
      </Button>
    </div>
  );
}
