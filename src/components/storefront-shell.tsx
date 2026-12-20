"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthModal } from "@/components/auth-form";
import { ProductDetailModal } from "@/components/product-detail-modal";
import { SearchOverlay } from "@/components/search-overlay";
import { SidePanel } from "@/components/side-panel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ConciergeBubble, SocialProofToast } from "@/components/storefront-extras";
import { useStore } from "@/context/store";
import type { Product } from "@/data/products";

type StorefrontContextValue = {
  mobileMenu: boolean;
  setMobileMenu: (open: boolean) => void;
  openSearch: () => void;
  openProduct: (product: Product) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function useStorefront() {
  const value = useContext(StorefrontContext);
  if (!value) throw new Error("useStorefront must be used inside StorefrontShell");
  return value;
}

export function StorefrontShell({
  children,
  showHeader = true,
}: {
  children: ReactNode;
  showHeader?: boolean;
}) {
  const router = useRouter();
  const { addToCart, setPanel, trackView } = useStore();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);

  const openSearch = () => setSearchOpen(true);
  const openProduct = (product: Product) => {
    trackView(product.id);
    setQuickView(product);
  };

  return (
    <StorefrontContext.Provider value={{ mobileMenu, setMobileMenu, openSearch, openProduct }}>
      <div className="min-h-screen overflow-x-clip bg-background text-foreground">
        {showHeader && (
          <SiteHeader mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} onFocusSearch={openSearch} />
        )}
        {children}
        <SiteFooter />
        <SidePanel onBrowse={() => router.push("/shop")} />
        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={openProduct} />
        <ProductDetailModal
          key={quickView?.id ?? "closed"}
          product={quickView}
          onClose={() => setQuickView(null)}
          onAdd={(product, quantity, variant) => {
            addToCart(product, quantity, variant);
            setPanel("cart");
          }}
        />
        <AuthModal />
        <SocialProofToast />
        <ConciergeBubble />
      </div>
    </StorefrontContext.Provider>
  );
}
