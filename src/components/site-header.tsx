"use client";

import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, Sparkles, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categories } from "@/data/products";
import { useStore } from "@/context/store";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop all" },
  ...categories.map((category) => ({ href: `/${category.name.toLowerCase()}`, label: category.name })),
] as const;

export function SiteHeader({
  mobileMenu,
  setMobileMenu,
  onFocusSearch,
}: {
  mobileMenu: boolean;
  setMobileMenu: (open: boolean) => void;
  onFocusSearch: () => void;
}) {
  const { cart, wishlist, setPanel, currentCustomer, hydrated } = useStore();
  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <header className="site-header sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-sm">
      <div className="relative mx-auto flex h-[56px] max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[58px] lg:px-10">
        <Button
          aria-label="Open menu"
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X /> : <Menu />}
        </Button>
        <Link href="/" className="brand-wordmark text-[24px] leading-none lg:text-[26px]" aria-label="VELMORA home">
          VELMORA<span className="brand-period">.</span>
        </Link>
        <nav className={`main-nav ${mobileMenu ? "main-nav-open" : ""}`} aria-label="Main navigation">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMobileMenu(false)}>
              {item.label}
            </Link>
          ))}
          <Link href="/ai-studio" onClick={() => setMobileMenu(false)} className="nav-pill">
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI Studio
          </Link>
          <Link href="/journal" onClick={() => setMobileMenu(false)}>
            The Journal
          </Link>
          <Link href="/admin" onClick={() => setMobileMenu(false)} className="md:hidden">
            Admin
          </Link>
        </nav>
        <div className="flex items-center gap-1">
          <Button aria-label="Search products" variant="ghost" size="icon" onClick={onFocusSearch}>
            <Search />
          </Button>
          <Link
            href={currentCustomer ? "/account" : "/login"}
            aria-label={currentCustomer ? `Your account, ${currentCustomer.name}` : "Sign in"}
            className="inline-flex h-9 items-center gap-1.5 px-2 text-[11px] uppercase tracking-[0.12em] text-foreground/80 hover:text-foreground"
          >
            <UserRound className="size-[18px]" />
            <span className="hidden max-w-[110px] truncate lg:inline">
              {hydrated ? (currentCustomer ? currentCustomer.name.split(" ")[0] : "Sign in") : ""}
            </span>
          </Link>
          <Button
            aria-label={`Wishlist, ${wishlist.length} saved`}
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setPanel("wishlist")}
          >
            <Heart />
            {wishlist.length > 0 && <span className="count-dot">{wishlist.length}</span>}
          </Button>
          <Button
            aria-label={`Shopping bag, ${cartCount} items`}
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setPanel("cart")}
          >
            <ShoppingBag />
            {cartCount > 0 && <span className="count-dot">{cartCount}</span>}
          </Button>
        </div>
      </div>
    </header>
  );
}
