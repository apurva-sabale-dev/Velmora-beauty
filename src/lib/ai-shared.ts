import type { Product } from "@/data/products";

export type AiSource = "gemini" | "fallback";

export type CatalogItem = Pick<Product, "id" | "name" | "category" | "type" | "price" | "description"> & {
  shades?: string[];
};

export type Concern = "Glow" | "Acne" | "Hydration";
export type Budget = "Essential" | "Ritual" | "Luxe";
export type Undertone = "Fair Warm" | "Medium Neutral" | "Deep Cool";
export type Verdict = "Gentle" | "Caution" | "Avoid for sensitive";

export type SkinScanResult = {
  skinType: string;
  hydration: number;
  notes: string[];
  productIds: string[];
  source: AiSource;
};

export type RoutineResult = { am: string[]; pm: string[]; tip: string; source: AiSource };

export type ShadeResult = { summary: string; productIds: string[]; source: AiSource };

export type IngredientResult = {
  name: string;
  verdict: Verdict;
  detail: string;
  tip: string;
  productIds: string[];
  source: AiSource;
};

export const CONCERNS: Concern[] = ["Glow", "Acne", "Hydration"];
export const BUDGETS: Budget[] = ["Essential", "Ritual", "Luxe"];
export const UNDERTONES: Undertone[] = ["Fair Warm", "Medium Neutral", "Deep Cool"];
export const VERDICTS: Verdict[] = ["Gentle", "Caution", "Avoid for sensitive"];

export function toCatalog(products: Product[]): CatalogItem[] {
  return products.map(({ id, name, category, type, price, description, shades }) => ({
    id,
    name,
    category,
    type,
    price,
    description,
    ...(shades?.length ? { shades } : {}),
  }));
}

function existing(catalog: CatalogItem[], ids: string[]) {
  const known = new Set(catalog.map((item) => item.id));
  return ids.filter((id) => known.has(id));
}

/** Keeps only ids present in the catalog, de-duplicated, topped up from `backup` to reach `count`. */
export function pickIds(catalog: CatalogItem[], ids: unknown, backup: string[], count: number) {
  const requested = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  return [...new Set([...existing(catalog, requested), ...existing(catalog, backup)])].slice(0, count);
}

const skincare = (catalog: CatalogItem[]) => catalog.filter((item) => item.category === "Skincare");

export function fallbackSkinScan(catalog: CatalogItem[]): SkinScanResult {
  return {
    skinType: "Combination — soft T-zone shine with dehydrated cheeks",
    hydration: 68,
    notes: [
      "Mild congestion along the chin suggested",
      "Barrier looks intact with room for richer night care",
      "SPF adherence will preserve your glass-skin progress",
    ],
    productIds: skincare(catalog)
      .slice(0, 3)
      .map((item) => item.id),
    source: "fallback",
  };
}

const ROUTINE_TIPS: Record<Concern, string> = {
  Glow: "Layer a light serum under SPF, then finish evenings with a petal mask twice weekly.",
  Acne: "Keep AM gentle and PM barrier-first — consistency beats intensity.",
  Hydration: "Mist, seal, sleep. Morning moisture and a richer night cream keep the glow locked in.",
};

export function budgetPool(catalog: CatalogItem[], budget: Budget) {
  const pool = skincare(catalog);
  if (budget === "Essential") return pool.filter((item) => item.price <= 549);
  if (budget === "Luxe") return pool.filter((item) => item.price >= 599);
  return pool;
}

export function fallbackRoutine(catalog: CatalogItem[], concern: Concern, budget: Budget): RoutineResult {
  const pool = budgetPool(catalog, budget);
  const pick = (...indexes: number[]) =>
    pool.length ? [...new Set(indexes.map((index) => pool[index % pool.length].id))] : [];
  return { am: pick(3, 0, 2), pm: pick(3, 0, 1, 5), tip: ROUTINE_TIPS[concern], source: "fallback" };
}

const SHADE_PICKS: Record<Undertone, string[]> = {
  "Fair Warm": ["p03", "p02", "p04", "p06"],
  "Medium Neutral": ["p01", "p02", "p05", "p03"],
  "Deep Cool": ["p01", "p05", "p06", "p04"],
};

export function fallbackShades(catalog: CatalogItem[], tone: Undertone): ShadeResult {
  const makeup = catalog.filter((item) => item.category === "Makeup").map((item) => item.id);
  return {
    summary: `For ${tone}, these shades sit closest to your natural flush and finish.`,
    productIds: pickIds(catalog, SHADE_PICKS[tone], makeup, 4),
    source: "fallback",
  };
}

export function fallbackIngredient(catalog: CatalogItem[], name: string): IngredientResult {
  const lower = name.toLowerCase();
  let verdict: Verdict = "Gentle";
  let detail = "Generally well tolerated and supportive for everyday sensitive-skin routines.";
  let tip = "Pair with a barrier cream if you’re layering actives.";
  let ids = ["p07", "p08", "p10"];
  if (/(alcohol|denat|fragrance|parfum|essential oil)/.test(lower)) {
    verdict = "Caution";
    detail = "May feel drying or reactive on compromised or very sensitive barriers.";
    tip = "Patch test and keep usage minimal around the eyes.";
    ids = ["p10", "p11", "p08"];
  }
  if (/(retinol|aha|bha|salicylic|glycolic|hydroquinone)/.test(lower)) {
    verdict = "Avoid for sensitive";
    detail = "Potent active — beautiful results for some, but often too assertive for reactive skin.";
    tip = "Buffer with ceramides and introduce slowly if your skin can tolerate it.";
    ids = ["p07", "p08", "p12"];
  }
  if (/(niacinamide|ceramide|hyaluronic|squalane|panthenol|centella|glycerin)/.test(lower)) {
    verdict = "Gentle";
    detail = "Barrier-friendly favourite often recommended for sensitive and dehydrated skin.";
    tip = "A lovely everyday support ingredient in VELMORA-style rituals.";
    ids = ["p07", "p08", "p11"];
  }
  const backup = skincare(catalog).map((item) => item.id);
  return { name, verdict, detail, tip, productIds: pickIds(catalog, ids, backup, 3), source: "fallback" };
}

/** Client-side call with an offline fallback when the route is unreachable. */
export async function callAiRoute<T>(path: string, body: unknown, fallback: () => T): Promise<T> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`${path} responded ${response.status}`);
    return (await response.json()) as T;
  } catch {
    return fallback();
  }
}
