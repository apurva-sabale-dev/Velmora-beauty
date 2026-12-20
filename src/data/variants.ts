import type { Product } from "@/data/products";

const SHADE_COLORS: Record<string, string> = {
  Rosewood: "#8E4B4F",
  "Nude Chai": "#B98A6E",
  "Berry Silk": "#7B2D43",
  Rose: "#C46A7A",
  Nude: "#C9A08A",
  Berry: "#7A2E48",
  Saffron: "#D9822B",
  Marigold: "#E8A33A",
  "Soft Coral": "#E58A75",
  "Dusk Peach": "#E3A487",
  "Rose Clay": "#B86F62",
  Amber: "#C47A3A",
  Linen: "#EBD3B8",
  Sand: "#D7B48F",
  Golden: "#C99A62",
  "Deep Honey": "#9A6638",
  "Clear Petal": "#F4D9DC",
  "Rose Glass": "#D99AA5",
  Petal: "#E9A6AE",
  Noir: "#1E1A1B",
  Espresso: "#4A3128",
  Plum: "#5E2F4A",
};

const DEFAULT_SHADES: Record<string, string[]> = {
  Lipsticks: ["Rosewood", "Nude Chai", "Berry Silk"],
  Blush: ["Petal", "Rose Clay", "Dusk Peach"],
  "Skin Tint": ["Linen", "Sand", "Golden", "Deep Honey"],
  Eyes: ["Noir", "Espresso", "Plum"],
  "Lip Gloss": ["Clear Petal", "Rose Glass", "Berry"],
};

export function shadeColor(name: string) {
  if (SHADE_COLORS[name]) return SHADE_COLORS[name];
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return `hsl(${hash} 38% 55%)`;
}

export type VariantOptions = { kind: "shade" | "size"; options: string[] } | null;

export function variantOptions(product: Product): VariantOptions {
  if (product.category === "Makeup") {
    const shades = product.shades?.length ? product.shades : DEFAULT_SHADES[product.type];
    return shades?.length ? { kind: "shade", options: shades } : null;
  }
  if ((product.sizes?.length ?? 0) >= 2) return { kind: "size", options: product.sizes as string[] };
  if (product.category === "Skincare" || product.category === "Haircare") {
    return { kind: "size", options: ["30 ml", "50 ml"] };
  }
  return null;
}

/** A complementary formula from the same category but a different step of the ritual. */
export function ritualPartner(product: Product, catalog: Product[]) {
  const candidates = catalog.filter(
    (item) => item.id !== product.id && item.category === product.category && item.type !== product.type,
  );
  if (!candidates.length) return null;
  const seed = [...product.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return candidates[seed % candidates.length];
}
