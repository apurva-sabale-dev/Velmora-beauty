import { GoogleGenerativeAI, type Part } from "@google/generative-ai";
import { initialProducts } from "@/data/products";
import { toCatalog, type CatalogItem } from "@/lib/ai-shared";

// gemini-2.5-flash is closed to new API keys; override with GEMINI_MODEL if your key still has access.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const TIMEOUT_MS = 20_000;

export function geminiConfigured() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && !key.startsWith("PASTE_"));
}

/** Runs a JSON-mode Gemini prompt. Returns null when the key is missing or the call fails. */
export async function askGemini(prompt: string, extraParts: Part[] = []): Promise<Record<string, unknown> | null> {
  if (!geminiConfigured()) return null;
  const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!).getGenerativeModel({
    model: MODEL,
    generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
  });
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const result = await model.generateContent([{ text: prompt }, ...extraParts], { timeout: TIMEOUT_MS });
      const parsed: unknown = JSON.parse(result.response.text());
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
    } catch (error) {
      console.error(`[gemini] attempt ${attempt}:`, error instanceof Error ? error.message : error);
    }
  }
  return null;
}

/** Uses the catalog sent by the client (includes admin edits), falling back to the bundled catalog. */
export function readCatalog(value: unknown): CatalogItem[] {
  if (!Array.isArray(value)) return toCatalog(initialProducts);
  const items = value
    .filter(
      (item): item is CatalogItem =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.category === "string" &&
        typeof item.price === "number",
    )
    .slice(0, 200)
    .map((item) => ({
      id: item.id.slice(0, 40),
      name: item.name.slice(0, 120),
      category: item.category,
      type: String(item.type ?? "").slice(0, 60),
      price: item.price,
      description: String(item.description ?? "").slice(0, 240),
      ...(Array.isArray(item.shades) ? { shades: item.shades.filter((s) => typeof s === "string").slice(0, 8) } : {}),
    }));
  return items.length ? items : toCatalog(initialProducts);
}

export function catalogForPrompt(catalog: CatalogItem[]) {
  return catalog
    .map(
      (item) =>
        `${item.id} | ${item.name} | ${item.category}/${item.type} | ₹${item.price} | ${item.description}${
          item.shades?.length ? ` | shades: ${item.shades.join(", ")}` : ""
        }`,
    )
    .join("\n");
}

export const BRAND_VOICE =
  "You are VELMORA's beauty advisor, a luxury Indian beauty brand. Be warm, specific and concise. Never diagnose medical conditions; suggest a dermatologist for anything severe.";

export function text(value: unknown, fallback: string, max = 220) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback;
}

export function textList(value: unknown, fallback: string[], count = 4) {
  const list = Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "") : [];
  return list.length ? list.slice(0, count).map((item) => item.trim().slice(0, 200)) : fallback;
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
