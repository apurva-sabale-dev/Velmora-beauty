import { fallbackSkinScan, pickIds, type SkinScanResult } from "@/lib/ai-shared";
import { askGemini, BRAND_VOICE, catalogForPrompt, readCatalog, readJson, text, textList } from "@/lib/gemini";

const MAX_IMAGE_CHARS = 6_000_000;

export async function POST(request: Request) {
  const body = await readJson(request);
  const catalog = readCatalog(body.catalog);
  const fallback = fallbackSkinScan(catalog);

  const match = typeof body.image === "string" ? body.image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/) : null;
  if (!match || match[2].length > MAX_IMAGE_CHARS) {
    return Response.json({ error: "Upload a JPEG, PNG or WebP selfie under 4 MB." }, { status: 400 });
  }

  const ai = await askGemini(
    `${BRAND_VOICE}
Analyse the selfie for cosmetic skin traits only (skin type, visible hydration, texture, tone evenness, shine). If no face is visible, say so in skinType and keep hydration at 50.
Then recommend exactly 3 products from this VELMORA catalog that suit what you see (prefer Skincare):
${catalogForPrompt(catalog)}

Respond as JSON: {"skinType": string (short headline, e.g. "Combination — shiny T-zone, dry cheeks"), "hydration": integer 0-100, "notes": string[3] (specific observations + advice), "productIds": string[3] (ids from the catalog)}`,
    [{ inlineData: { mimeType: match[1], data: match[2] } }],
  );

  if (!ai) return Response.json(fallback);

  const hydration = Number(ai.hydration);
  const result: SkinScanResult = {
    skinType: text(ai.skinType, fallback.skinType, 90),
    hydration: Number.isFinite(hydration) ? Math.round(Math.min(100, Math.max(0, hydration))) : fallback.hydration,
    notes: textList(ai.notes, fallback.notes, 3),
    productIds: pickIds(catalog, ai.productIds, fallback.productIds, 3),
    source: "gemini",
  };
  return Response.json(result);
}
