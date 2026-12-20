"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    id: 1,
    image: "/velmora/hero-slide-1.jpg",
    alt: "Confident woman in soft rose-toned makeup",
    focus: "object-[65%_22%]",
    imageClass: "",
    eyebrow: "A softer kind of statement",
    title: (
      <>
        Discover the
        <br />
        beauty of <em className="italic text-[#f3dce2]">being you.</em>
      </>
    ),
    description: (
      <>
        Beauty essentials made for every shade,
        <br className="hidden sm:block" /> every style and every day.
      </>
    ),
    primaryCta: { href: "/ai-studio", label: "Try AI Skin Studio", icon: true },
    secondaryLabel: "Find your favourites",
    note: "Thoughtfully made. Always you.",
  },
  {
    id: 2,
    image: "/velmora/hero-slide-2.jpg",
    alt: "Close-up dewy glass-skin beauty portrait",
    focus: "object-[28%_24%]",
    imageClass: "",
    eyebrow: "Intelligent radiance",
    title: (
      <>
        AI-Powered Korean
        <br />
        Glass Skin <em className="italic text-[#f3dce2]">Rituals</em>
      </>
    ),
    description: (
      <>
        Map your skin in seconds, then meet a ritual
        <br className="hidden sm:block" /> crafted for dewy, lit-from-within clarity.
      </>
    ),
    primaryCta: { href: "/ai-studio", label: "✨ Scan Your Skin", icon: false },
    secondaryLabel: "Find your favourites",
    note: "Personalized. Precise. Purely you.",
  },
  {
    id: 3,
    image: "/velmora/hero-slide-3.jpg",
    alt: "Editorial velvet lip and glow beauty portrait",
    focus: "object-[68%_22%]",
    imageClass: "brightness-110 contrast-95",
    eyebrow: "Shade intelligence",
    title: (
      <>
        Curated Shades for
        <br />
        Every Indian <em className="italic text-[#f3dce2]">Undertone</em>
      </>
    ),
    description: (
      <>
        Warm, cool or neutral — find complexion and colour
        <br className="hidden sm:block" /> matches that feel like second skin.
      </>
    ),
    primaryCta: { href: "/ai-studio", label: "Find Your Shade", icon: false },
    secondaryLabel: "Shop the edit",
    note: "Every undertone, beautifully considered.",
  },
];

export function HeroCarousel({ onShop }: { onShop: () => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [paused]);

  const go = (direction: -1 | 1) => {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  };

  const slide = slides[index];

  return (
    <section
      className="hero-fold flex h-[calc(100vh-104px)] max-h-[600px] min-h-[520px] w-full flex-col"
      aria-labelledby="campaign-title"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative isolate min-h-0 w-full flex-1 overflow-hidden bg-ink">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.alt}
              className={`h-full w-full object-cover ${slide.focus} md:object-[75%_34%] ${slide.imageClass}`}
              decoding="async"
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#24181C]/65 via-[#24181C]/25 to-transparent md:bg-gradient-to-r md:from-[#261B1F]/42 md:via-[#261B1F]/15" />

        <div className="relative z-30 flex h-full min-h-0 flex-col justify-end px-5 pb-5 pt-10 md:justify-center md:px-9 md:pb-6 lg:px-12 lg:pb-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={`copy-${slide.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              <p className="eyebrow text-[0.62rem] text-[#f3dce2]">
                <span className="eyebrow-line bg-[#f3dce2]" /> {slide.eyebrow}
              </p>
              <h1
                id="campaign-title"
                className="font-display mt-2 max-w-lg text-[1.9rem] leading-[1.05] text-[#f8eef1] md:text-[2.55rem] lg:text-[2.85rem]"
              >
                {slide.title}
              </h1>
              <p className="mt-2.5 max-w-md text-[13px] leading-6 text-[#f8eef1]/78 md:text-sm md:leading-6">
                {slide.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href={slide.primaryCta.href}
                  className="inline-flex h-10 w-fit items-center justify-center gap-2 bg-[#f8eef1] px-5 text-[11px] font-medium uppercase tracking-[0.13em] text-[oklch(25%_0.04_350)] transition-colors hover:bg-white"
                >
                  {slide.primaryCta.icon ? <Sparkles className="size-3.5" /> : null}
                  {slide.primaryCta.label}
                </Link>
                <Button
                  variant="outlineLight"
                  onClick={onShop}
                  className="h-10 w-fit px-5 text-[11px]"
                >
                  {slide.secondaryLabel} <ArrowRight className="size-3.5" />
                </Button>
              </div>
              <p className="mt-3 text-[9px] uppercase tracking-[0.16em] text-[#f8eef1]/55">
                {slide.note}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-4 flex items-center justify-between gap-4 md:mt-5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
              {slides.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 transition-all ${
                    i === index ? "w-8 bg-[#f8eef1]" : "w-3.5 bg-[#f8eef1]/35 hover:bg-[#f8eef1]/55"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[9px] uppercase tracking-[0.16em] text-[#f8eef1]/55">
                0{index + 1} / 0{slides.length}
              </span>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => go(-1)}
                className="inline-flex h-8 w-8 items-center justify-center border border-[#f8eef1]/30 text-[#f8eef1] hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">&lt;</span>
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => go(1)}
                className="inline-flex h-8 w-8 items-center justify-center border border-[#f8eef1]/30 text-[#f8eef1] hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">&gt;</span>
              </button>
            </div>
          </div>
        </div>

        <span
          className="pointer-events-none absolute right-4 top-4 z-30 hidden text-[9px] uppercase leading-relaxed tracking-[0.18em] text-[#f8eef1]/70 md:block"
          aria-hidden="true"
        >
          A LITTLE
          <br />
          LOVE, ALWAYS
        </span>
      </div>
      <div className="mx-auto flex w-full max-w-[1380px] shrink-0 items-center justify-between px-4 py-1.5 sm:px-6 text-[9px] uppercase tracking-[0.12em] text-mist lg:px-10 lg:py-2">
        <span>Made for your every day</span>
        <a href="#highlights" className="inline-flex items-center gap-2 hover:text-ink">
          A world of VELMORA ↓
        </a>
      </div>
    </section>
  );
}
