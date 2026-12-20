"use client";

import { useMemo, useState } from "react";
import { CategoryHero } from "@/components/category-hero";
import { ProductCard } from "@/components/product-card";
import { useStorefront } from "@/components/storefront-shell";
import { useStore } from "@/context/store";
import { subcategories, type BeautyCategory } from "@/data/products";

const FILTERS = ["All", "Makeup", "Skincare", "Haircare", "Bodycare"] as const;

export function ProductCatalog({
  lockedCategory,
  hero,
}: {
  lockedCategory?: BeautyCategory;
  hero: { title: string; subtitle: string; image: string };
}) {
  const { products, wishlist, addToCart, toggleWishlist } = useStore();
  const { openProduct } = useStorefront();
  const [activeCategory, setActiveCategory] = useState<BeautyCategory | "All">(lockedCategory ?? "All");
  const [subtype, setSubtype] = useState("All");
  const [sort, setSort] = useState("featured");

  const category = lockedCategory ?? activeCategory;
  const pills = lockedCategory ? ["All", ...subcategories[lockedCategory]] : [...FILTERS];
  const activePill = lockedCategory ? subtype : category;

  const visibleProducts = useMemo(() => {
    const result = products.filter((product) => {
      const categoryMatches = category === "All" || product.category === category;
      const typeMatches = !lockedCategory || subtype === "All" || product.type === subtype;
      return categoryMatches && typeMatches;
    });
    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [category, lockedCategory, subtype, sort, products]);

  const selectPill = (label: string) => {
    if (lockedCategory) {
      setSubtype(label);
      return;
    }
    setActiveCategory(label as BeautyCategory | "All");
    setSubtype("All");
  };

  return (
    <>
      <CategoryHero
        title={hero.title}
        subtitle={hero.subtitle}
        image={hero.image}
        pills={pills}
        active={activePill}
        onSelect={selectPill}
      />
      <section className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pb-20">
        <div className="mx-auto max-w-[1380px]">
          <div className="flex justify-end">
            <label className="flex items-center gap-2 text-[12px] text-[#8A7464]">
              Sort by
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort products"
                className="bg-transparent py-1 text-[12px] text-[#1C1416] outline-none"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>

          {visibleProducts.length ? (
            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
              {visibleProducts.map((product) => (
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
          ) : (
            <div className="py-20 text-center">
              <p className="font-display text-3xl text-[#1C1416]">Nothing in this edit yet.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
