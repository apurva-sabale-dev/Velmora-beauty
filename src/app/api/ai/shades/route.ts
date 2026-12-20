import { fallbackShades, pickIds, UNDERTONES, type ShadeResult, type Undertone } from "@/lib/ai-shared";
import { askGemini, BRAND_VOICE, catalogForPrompt, readCatalog, readJson, text } from "@/lib/gemini";

export async function POST(request: Request) {
  const body = await readJson(request);
  const catalog = readCatalog(body.catalog);
  const tone = UNDERTONES.includes(body.tone as Undertone) ? (body.tone as Undertone) : "Medium Neutral";
  const fallback = fallbackShades(catalog, tone);
  const makeup = catalog.filter((item) => item.category === "Makeup");

  const ai = await askGemini(
    `${BRAND_VOICE}
The shopper's complexion is "${tone}" (depth + undertone), common in Indian skin tones.
Pick the 4 most flattering makeup products for them from this list, naming the best shade where shades are listed:
${catalogForPrompt(makeup.length ? makeup : catalog)}

Respond as JSON: {"summary": string (2 sentences explaining why these colours and finishes suit a ${tone} undertone, mentioning specific shades), "productIds": string[4]}`,
  );

  if (!ai) return Response.json(fallback);

  const result: ShadeResult = {
    summary: text(ai.summary, fallback.summary, 600),
    productIds: pickIds(catalog, ai.productIds, fallback.productIds, 4),
    source: "gemini",
  };
  return Response.json(result);
}
