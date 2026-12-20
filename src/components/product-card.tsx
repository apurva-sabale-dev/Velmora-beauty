"use client";

import Image from "next/image";
import { Heart, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/data/products";

export function ProductCard({
  product,
  isSaved,
  onWishlist,
  onAdd,
  onOpen,
}: {
  product: Product;
  isSaved: boolean;
  onWishlist: () => void;
  onAdd: () => void;
  onOpen: () => void;
}) {
  return (
    <article className={`product-card product-card-${product.category.toLowerCase()}`}>
      <div className="product-image-wrap">
        <Image
          className="product-image"
          src={product.image}
          alt={product.name}
          width={1024}
          height={1024}
          loading="lazy"
        />
        <button
          type="button"
          className="absolute inset-0 z-[1] cursor-pointer bg-transparent"
          aria-label={`View details for ${product.name}`}
          onClick={onOpen}
        />
        <span className="product-tag pointer-events-none">{product.tag}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isSaved}
          className={`product-heart relative z-[2] ${isSaved ? "product-heart-saved" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onWishlist();
          }}
        >
          <Heart className={isSaved ? "fill-current" : ""} />
        </Button>
        <div className="product-add relative z-[2]">
          <Button
            variant="secondary"
            onClick={(event) => {
              event.stopPropagation();
              onAdd();
            }}
            className="h-10 w-full rounded-none bg-background/95 text-xs uppercase tracking-[0.1em] hover:bg-background"
          >
            <Plus className="size-4" /> Add to bag
          </Button>
        </div>
      </div>
      <div className="product-details">
        <div className="product-title-line">
          <div>
            <p className="product-category" suppressHydrationWarning>
              {product.category} <span>·</span> {product.type}
            </p>
            <button type="button" className="text-left" onClick={onOpen}>
              <h3 suppressHydrationWarning>{product.name}</h3>
            </button>
          </div>
          <span className="product-rating">
            <Star className="size-3 fill-current" /> {product.rating}
          </span>
        </div>
        <div className="product-price-line">
          <span>{formatPrice(product.price)}</span>
          <span className="product-original">{formatPrice(product.originalPrice)}</span>
          <span className="product-discount">
            Save {Math.round((1 - product.price / product.originalPrice) * 100)}%
          </span>
        </div>
      </div>
    </article>
  );
}
