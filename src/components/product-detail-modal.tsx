"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { Eye, Heart, Minus, Plus, ShoppingBag, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { formatPrice, type Product } from "@/data/products";
import { getProductStory } from "@/data/product-story";
import { ritualPartner, shadeColor, variantOptions } from "@/data/variants";

export function ProductDetailModal({
  product,
  onClose,
  onAdd,
}: {
  product: Product | null;
  onClose: () => void;
  onAdd: (product: Product, quantity: number, variant?: string) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const { productStats, products, addToCart, setPanel } = useStore();

  useEffect(() => {
    if (!product) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  if (!product) return null;

  const live = products.find((item) => item.id === product.id) ?? product;
  const stats = productStats[product.id] ?? { views: 0, wishlist: 0, cart: 0 };
  const story = getProductStory(product);
  const isDataImage = product.image.startsWith("data:");
  const variants = variantOptions(product);
  const variant = selectedVariant ?? variants?.options[0];
  const partner = ritualPartner(live, products);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onAdd(product, quantity, variant);
    onClose();
  };

  const addCombo = () => {
    if (!partner) return;
    addToCart(live, 1, variant);
    addToCart(partner, 1, variantOptions(partner)?.options[0]);
    setPanel("cart");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[oklch(15%_0.02_350_/_0.48)] px-0 sm:items-center sm:px-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-quickview-title"
        className="relative max-h-[90dvh] w-full max-w-[920px] sm:max-h-[92vh] overflow-y-auto border border-border bg-background shadow-[0_24px_60px_oklch(25%_0.04_350_/_0.18)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close product details"
          className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center bg-background/90 text-muted-foreground hover:text-foreground"
          onClick={onClose}
        >
          <X className="size-4" />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[4/5] bg-secondary/40 md:aspect-auto md:min-h-[520px]">
            {isDataImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 460px"
              />
            )}
          </div>

          <form onSubmit={submit} className="flex flex-col px-4 py-6 sm:px-8 sm:py-8 md:py-9">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {product.category} · {product.type}
            </p>
            <h2 id="product-quickview-title" className="font-display mt-3 text-3xl leading-none md:text-4xl">
              {product.name}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="text-lg font-medium">{formatPrice(product.price)}</span>
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-primary">
                <Star className="size-3 fill-current" /> {live.rating}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

            {variants && (
              <fieldset className="mt-5">
                <legend className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {variants.kind === "shade" ? "Shade" : "Size"} ·{" "}
                  <span className="normal-case tracking-normal text-foreground">{variant}</span>
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {variants.options.map((option) =>
                    variants.kind === "shade" ? (
                      <button
                        key={option}
                        type="button"
                        aria-label={`Shade ${option}`}
                        aria-pressed={variant === option}
                        title={option}
                        onClick={() => setSelectedVariant(option)}
                        className={`size-8 rounded-full border border-black/10 transition ${
                          variant === option ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: shadeColor(option) }}
                      />
                    ) : (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={variant === option}
                        onClick={() => setSelectedVariant(option)}
                        className={`h-9 min-w-[64px] border px-3 text-xs uppercase tracking-[0.08em] transition ${
                          variant === option
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:border-foreground/40"
                        }`}
                      >
                        {option}
                      </button>
                    ),
                  )}
                </div>
              </fieldset>
            )}

            <div className="mt-6 space-y-5 border-t border-border pt-5">
              <DetailBlock title="Key Benefits" items={story.benefits} />
              <DetailBlock title="Star Ingredients" items={story.ingredients} />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">How to Use</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">{story.howToUse}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="quantity-stepper border border-border">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span aria-live="polite">{quantity}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((current) => Math.min(12, current + 1))}
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
              <Button type="submit" className="h-11 flex-1 rounded-none text-xs uppercase tracking-[0.12em]">
                <Plus className="size-4" /> Add to Bag
              </Button>
            </div>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3.5" /> {stats.views.toLocaleString("en-IN")} views
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="size-3.5" /> {stats.wishlist.toLocaleString("en-IN")} saved
              </span>
              <span className="inline-flex items-center gap-1">
                <ShoppingBag className="size-3.5" /> {stats.cart.toLocaleString("en-IN")} added to bag
              </span>
            </p>
          </form>
        </div>
        {partner && (
          <section className="border-t border-border px-4 py-6 sm:px-8 sm:py-7" aria-labelledby="ritual-bundle-title">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Frequently bought together</p>
            <h3 id="ritual-bundle-title" className="font-display mt-1 text-3xl">
              Complete the Ritual
            </h3>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
                <BundleItem product={live} note={variant} />
                <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <BundleItem product={partner} note={variantOptions(partner)?.options[0]} />
              </div>
              <div className="flex w-full flex-col items-start gap-2 sm:ml-auto sm:w-auto sm:items-end">
                <p className="text-sm">
                  Ritual total <strong className="text-base">{formatPrice(live.price + partner.price)}</strong>
                </p>
                <Button
                  type="button"
                  onClick={addCombo}
                  className="h-11 w-full rounded-none px-5 text-xs uppercase tracking-[0.12em] sm:w-auto"
                >
                  <ShoppingBag className="size-4" /> Add Combo to Bag
                </Button>
              </div>
            </div>
          </section>
        )}
        <CustomerReviews productId={product.id} rating={live.rating} />
      </div>
    </div>
  );
}

function BundleItem({ product, note }: { product: Product; note?: string }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:w-[180px] sm:flex-none sm:gap-3">
      <div className="relative size-14 shrink-0 sm:size-16 overflow-hidden bg-secondary/40">
        {product.image.startsWith("data:") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <Image src={product.image} alt="" fill className="object-cover" sizes="64px" />
        )}
      </div>
      <div className="min-w-0">
        <p className="line-clamp-2 text-xs leading-snug">{product.name}</p>
        {note && <p className="mt-0.5 text-[10px] text-muted-foreground">{note}</p>}
        <p className="mt-0.5 text-xs font-medium">{formatPrice(product.price)}</p>
      </div>
    </div>
  );
}

function StarRow({ value, size = "size-3.5" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex text-primary" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`${size} ${star <= Math.round(value) ? "fill-current" : "opacity-30"}`} />
      ))}
    </span>
  );
}

function CustomerReviews({ productId, rating }: { productId: string; rating: number }) {
  const { reviews, addReview, currentCustomer } = useStore();
  const list = reviews[productId] ?? [];
  const [score, setScore] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [guestName, setGuestName] = useState("");
  const [thanks, setThanks] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    addReview(productId, score, text, guestName);
    setText("");
    setGuestName("");
    setScore(5);
    setThanks(true);
  };

  return (
    <section className="border-t border-border px-4 py-6 sm:px-8 sm:py-7" aria-labelledby="customer-reviews-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Customer Reviews</p>
          <h3 id="customer-reviews-title" className="font-display mt-1 text-3xl">
            {rating.toFixed(1)} <span className="text-base text-muted-foreground">/ 5</span>
          </h3>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <StarRow value={rating} /> {list.length} written reviews
        </p>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-[1.15fr_0.85fr]">
        <ul className="max-h-[260px] space-y-4 overflow-y-auto pr-2">
          {list.map((review) => (
            <li key={review.id} className="border-b border-border pb-4 last:border-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StarRow value={review.rating} size="size-3" />
                <span className="text-[11px] text-muted-foreground">{review.createdAt}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">{review.text}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                {review.author}
                {review.city ? ` · ${review.city}` : ""}
              </p>
            </li>
          ))}
        </ul>

        <form onSubmit={submit} className="h-fit border border-border p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Write a review</p>
          <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={score === star}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onMouseEnter={() => setHover(star)}
                onClick={() => setScore(star)}
                className="text-primary"
              >
                <Star className={`size-5 ${star <= (hover || score) ? "fill-current" : "opacity-30"}`} />
              </button>
            ))}
          </div>
          {!currentCustomer && (
            <input
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="mt-3 h-10 w-full border border-border bg-background px-3 text-sm outline-none"
            />
          )}
          <textarea
            required
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setThanks(false);
            }}
            placeholder="How did it feel on your skin?"
            aria-label="Your review"
            className="mt-3 min-h-[84px] w-full border border-border bg-background px-3 py-2 text-sm outline-none"
          />
          <Button type="submit" className="mt-3 h-10 w-full rounded-none text-xs uppercase tracking-[0.12em]">
            Post review
          </Button>
          {thanks && <p className="mt-2 text-xs text-primary">Thank you — your review is live.</p>}
          {currentCustomer && (
            <p className="mt-2 text-[11px] text-muted-foreground">Posting as {currentCustomer.name}</p>
          )}
        </form>
      </div>
    </section>
  );
}

function DetailBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{title}</p>
      <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
