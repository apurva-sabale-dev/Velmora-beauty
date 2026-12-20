"use client";

import { ProductCatalog } from "@/components/product-catalog";
import { StorefrontShell } from "@/components/storefront-shell";
import type { BeautyCategory } from "@/data/products";

const edits: Record<BeautyCategory, { subtitle: string; image: string }> = {
  Makeup: {
    subtitle: "Colour, worn like light on the skin.",
    image: "/images/banner-makeup.jpg",
  },
  Skincare: {
    subtitle: "A quieter kind of glow, kept daily.",
    image: "/images/banner-skincare.jpg",
  },
  Haircare: {
    subtitle: "Softness, from scalp to ends.",
    image: "/images/banner-haircare.jpg",
  },
  Bodycare: {
    subtitle: "The ritual that follows you out the door.",
    image: "/images/banner-bodycare.jpg",
  },
};

export function CategoryView({ category }: { category: BeautyCategory }) {
  const edit = edits[category];
  return (
    <StorefrontShell>
      <ProductCatalog lockedCategory={category} hero={{ title: category, subtitle: edit.subtitle, image: edit.image }} />
    </StorefrontShell>
  );
}
