"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Heart, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { HeroCarousel } from "@/components/hero-carousel";
import { ProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";
import { StorefrontShell, useStorefront } from "@/components/storefront-shell";
import { useStore } from "@/context/store";
import { categories, IMG } from "@/data/products";

const AI_TEASERS = [
  { title: "Selfie Skin Analyzer", note: "Read skin type and hydration." },
  { title: "AM/PM Routine Builder", note: "A ritual for morning and night." },
  { title: "Shade Matcher", note: "Undertones, considered." },
  { title: "Ingredient Decoder", note: "Gentle or not — at a glance." },
];

/** Curated homepage edit: 3 products per category, every image unique. */
const FEATURED_IDS = [
  "p01",
  "p02",
  "p03",
  "p07",
  "p09",
  "p10",
  "p13",
  "p14",
  "p16",
  "p19",
  "p20",
  "p24",
] as const;

export function HomePage() {
  return (
    <StorefrontShell showHeader={false}>
      <HomeFold />
    </StorefrontShell>
  );
}

function HomeFold() {
  const router = useRouter();
  const { products, wishlist, addToCart, toggleWishlist } = useStore();
  const { mobileMenu, setMobileMenu, openSearch, openProduct } = useStorefront();
  const featured = FEATURED_IDS.map((id) => products.find((product) => product.id === id)).filter(
    (product): product is NonNullable<typeof product> => Boolean(product),
  );

  return (
    <>
      <div className="above-fold flex flex-col">
        <div className="announcement-bar flex h-8 shrink-0 items-center justify-center gap-2 whitespace-nowrap px-4 text-center text-[9px] font-medium uppercase tracking-[0.12em]">
          <Sparkles className="size-2.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">Free delivery on orders over ₹499</span>
          <span className="hidden sm:inline">A little beauty, delivered free on orders over ₹499</span>
          <span aria-hidden="true">✳</span>
        </div>
        <div className="site-header-fold shrink-0">
          <SiteHeader mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} onFocusSearch={openSearch} />
        </div>
        <div className="shrink-0">
          <HeroCarousel onShop={() => router.push("/shop")} />
        </div>
      </div>

      <section id="highlights" className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="section-heading flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Your ritual, your rules</p>
            <h2>
              Find your kind of <em>beautiful.</em>
            </h2>
          </div>
          <Link href="/shop" className="text-xs uppercase tracking-[0.14em] text-primary underline-offset-4 hover:underline">
            Shop all →
          </Link>
        </div>
        <div className="category-grid mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-4 md:gap-4">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              href={`/${category.name.toLowerCase()}`}
              className={`category-tile category-tile-${category.name.toLowerCase()} group text-left`}
            >
              <span className="category-image-wrap">
                <Image src={category.image} alt={`${category.name} collection`} width={1024} height={1024} />
                <span className="category-number">0{index + 1}</span>
                <span className="category-arrow">
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-2">
                <span className="category-title">{category.name}</span>
                <span className="category-count">{category.count}</span>
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">{category.note}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-[#EFE8E4] bg-[#FCFAF9] text-[#2A2124]" aria-label="Brand promises">
        <div className="mx-auto grid max-w-[1100px] grid-cols-2 gap-x-6 gap-y-8 px-6 py-10 md:grid-cols-4 md:py-12">
          {[
            { icon: Leaf, title: "Clean Formulas", note: "Considered ingredients, nothing harsh." },
            { icon: ShieldCheck, title: "Dermatologist Tested", note: "Gentle enough for everyday skin." },
            { icon: Sparkles, title: "AI Shade-Matched", note: "Undertones, read with care." },
            { icon: Heart, title: "Cruelty-Free", note: "Beauty, never tested on animals." },
          ].map((promise) => (
            <div key={promise.title} className="text-center">
              <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#F7EFEA] text-[#9E7656]">
                <promise.icon className="size-4" aria-hidden="true" />
              </span>
              <p className="font-display mt-3 text-lg leading-tight">{promise.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#2A2124]/80">{promise.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="section-heading">
          <p className="eyebrow">From the shelf</p>
          <h2>
            Little things. <em>Big love.</em>
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={wishlist.includes(product.id)}
              onWishlist={() => toggleWishlist(product.id)}
              onAdd={() => addToCart(product)}
              onOpen={() => openProduct(product)}
            />
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/35 px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-[1380px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">
                <Sparkles className="size-3" /> VELMORA intelligence
              </p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl md:text-5xl">
                AI Beauty <em>Studio.</em>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Four tools, ready when you are. Open the studio for the full experience.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {AI_TEASERS.map((tool) => (
              <Link key={tool.title} href="/ai-studio" className="ai-tool-card block">
                <h3>{tool.title}</h3>
                <p className="mt-2 text-muted-foreground">{tool.note}</p>
              </Link>
            ))}
          </div>
          <Link
            href="/ai-studio"
            className="mt-8 inline-flex h-11 items-center gap-2 border border-foreground/30 px-5 text-xs uppercase tracking-[0.12em] hover:bg-secondary"
          >
            Enter the studio <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="routine-section mx-auto grid max-w-[1380px] grid-cols-1 md:grid-cols-[0.95fr_1.05fr]">
        <div className="routine-art relative min-h-[300px] overflow-hidden md:min-h-[460px]">
          <Image
            src={IMG.skincare}
            alt="A dewy serum and cream for a soothing skincare ritual"
            width={1024}
            height={1024}
            className="h-full w-full object-cover object-[center_20%] md:object-center"
          />
          <span className="routine-stamp">
            A little ritual
            <br />
            goes a long way
          </span>
        </div>
        <div className="routine-copy flex flex-col justify-center px-7 py-12 md:px-[12%] md:py-16">
          <p className="eyebrow">Made for the in-between</p>
          <h2>
            Make time
            <br />
            for <em>yourself.</em>
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
            Slow mornings, long days, little wins. Meet the considered essentials that fit beautifully into your kind of day.
          </p>
          <Link
            href="/skincare"
            className="mt-7 inline-flex h-11 w-fit items-center gap-2 border border-foreground/30 px-5 text-xs uppercase tracking-[0.11em] hover:bg-secondary"
          >
            Explore skincare <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
