import { fallbackIngredient, pickIds, VERDICTS, type IngredientResult, type Verdict } from "@/lib/ai-shared";
import { askGemini, BRAND_VOICE, catalogForPrompt, readCatalog, readJson, text } from "@/lib/gemini";

export async function POST(request: Request) {
  const body = await readJson(request);
  const catalog = readCatalog(body.catalog);
  const name = typeof body.ingredient === "string" ? body.ingredient.trim().slice(0, 300) : "";
  if (!name) return Response.json({ error: "Enter an ingredient to decode." }, { status: 400 });
  const fallback = fallbackIngredient(catalog, name);

  const ai = await askGemini(
    `${BRAND_VOICE}
Decode this cosmetic ingredient (or short INCI list) for someone with sensitive skin: "${name}".
Then suggest 3 gentle VELMORA products from this catalog that suit a sensitive-skin routine around it:
${catalogForPrompt(catalog)}

Respond as JSON: {"name": string (cleaned-up ingredient name), "verdict": one of ${VERDICTS.map((v) => `"${v}"`).join(", ")}, "detail": string (what it does + how sensitive skin tends to react, 1-2 sentences), "tip": string (one practical usage tip), "productIds": string[3]}`,
  );

  if (!ai) return Response.json(fallback);

  const result: IngredientResult = {
    name: text(ai.name, name, 80),
    verdict: VERDICTS.includes(ai.verdict as Verdict) ? (ai.verdict as Verdict) : fallback.verdict,
    detail: text(ai.detail, fallback.detail, 320),
    tip: text(ai.tip, fallback.tip, 220),
    productIds: pickIds(catalog, ai.productIds, fallback.productIds, 3),
    source: "gemini",
  };
  return Response.json(result);
}
