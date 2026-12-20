"use client";

import { ProductCatalog } from "@/components/product-catalog";
import { StorefrontShell } from "@/components/storefront-shell";

export default function ShopPage() {
  return (
    <StorefrontShell>
      <ProductCatalog
        hero={{
          title: "The edit",
          subtitle: "The whole ritual, gathered in one place.",
          image: "/images/banner-shop.jpg",
        }}
      />
    </StorefrontShell>
  );
}
