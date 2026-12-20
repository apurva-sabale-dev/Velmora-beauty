import { budgetPool, BUDGETS, CONCERNS, fallbackRoutine, pickIds, type Budget, type Concern, type RoutineResult } from "@/lib/ai-shared";
import { askGemini, BRAND_VOICE, catalogForPrompt, readCatalog, readJson, text } from "@/lib/gemini";

const BUDGET_NOTES: Record<Budget, string> = {
  Essential: "Essential: keep the full routine under ₹1,500, using products priced ₹549 or less.",
  Ritual: "Ritual: a balanced mid-range edit.",
  Luxe: "Luxe: favour premium picks priced ₹599 and above.",
};

export async function POST(request: Request) {
  const body = await readJson(request);
  const catalog = readCatalog(body.catalog);
  const concern = CONCERNS.includes(body.concern as Concern) ? (body.concern as Concern) : "Glow";
  const budget = BUDGETS.includes(body.budget as Budget) ? (body.budget as Budget) : "Ritual";
  const fallback = fallbackRoutine(catalog, concern, budget);
  const pool = budgetPool(catalog, budget);
  const allowed = pool.length ? pool : catalog.filter((item) => item.category === "Skincare");

  const ai = await askGemini(
    `${BRAND_VOICE}
Build an AM and PM skincare routine for the concern "${concern}". Budget — ${BUDGET_NOTES[budget]}
Only use products from this list, in correct layering order (cleanse → treat → moisturise → SPF in the morning):
${catalogForPrompt(allowed)}

Respond as JSON: {"am": string[2-4] (product ids), "pm": string[2-4] (product ids), "tip": string (one or two sentences tailored to ${concern})}`,
  );

  if (!ai) return Response.json(fallback);

  const result: RoutineResult = {
    am: pickIds(allowed, ai.am, fallback.am, 4),
    pm: pickIds(allowed, ai.pm, fallback.pm, 4),
    tip: text(ai.tip, fallback.tip, 260),
    source: "gemini",
  };
  return Response.json(result);
}
