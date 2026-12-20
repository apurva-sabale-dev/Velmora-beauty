"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Beaker,
  Droplets,
  Loader2,
  Palette,
  ScanFace,
  Sparkles,
  Sunrise,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/data/products";
import { useStore } from "@/context/store";
import {
  callAiRoute,
  fallbackIngredient,
  fallbackRoutine,
  fallbackShades,
  fallbackSkinScan,
  toCatalog,
  type AiSource,
  type IngredientResult,
  type RoutineResult,
  type ShadeResult,
  type SkinScanResult,
} from "@/lib/ai-shared";

type ToolId = "analyzer" | "routine" | "shade" | "decoder";

const tools: { id: ToolId; title: string; blurb: string; icon: typeof ScanFace }[] = [
  {
    id: "analyzer",
    title: "AI Selfie Skin Analyzer",
    blurb: "Upload a selfie to read skin type, hydration and product matches.",
    icon: ScanFace,
  },
  {
    id: "routine",
    title: "AI AM/PM Routine Builder",
    blurb: "Choose a concern and budget for a custom morning & night ritual.",
    icon: Sunrise,
  },
  {
    id: "shade",
    title: "AI Shade & Undertone Matcher",
    blurb: "Match complexion and makeup shades to your undertone.",
    icon: Palette,
  },
  {
    id: "decoder",
    title: "AI Ingredient Decoder",
    blurb: "Paste any ingredient and check sensitive-skin friendliness.",
    icon: Beaker,
  },
];

export function AiStudioSection({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<ToolId>("analyzer");

  return (
    <section id="ai-studio" className={`border-y border-border/60 bg-secondary/25 ${compact ? "px-4 py-10 sm:px-6 lg:px-10 lg:py-14" : "px-4 py-12 sm:px-6 lg:px-10 lg:py-16"}`}>
      <div className="mx-auto max-w-[1380px]">
        <div className="ai-heading section-heading flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">
              <Sparkles className="size-3" /> VELMORA intelligence
            </p>
            <h2>
              AI Beauty <em>Studio.</em>
            </h2>
          </div>
          <p className="max-w-[340px] pb-1 text-sm leading-relaxed text-muted-foreground">
            Four interactive tools powered by Gemini AI, matched to the VELMORA shelf. Explore, play, and find what feels like you.
          </p>
        </div>

        <div
          className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0"
          role="tablist"
          aria-label="AI Studio tools"
        >
          {tools.map((tool) => {
            const Icon = tool.icon;
            const selected = active === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`ai-tool-card w-[72vw] max-w-[270px] shrink-0 snap-start text-left md:w-auto md:max-w-none ${selected ? "border-primary" : ""}`}
                onClick={() => setActive(tool.id)}
              >
                <Icon className="size-5 text-primary" />
                <h3 className="mt-3">{tool.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{tool.blurb}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 border border-border bg-background p-5 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {active === "analyzer" && <SkinAnalyzer />}
              {active === "routine" && <RoutineBuilder />}
              {active === "shade" && <ShadeMatcher />}
              {active === "decoder" && <IngredientDecoder />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Analyzing({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-primary">
      <Loader2 className="size-4 animate-spin" />
      {label}
    </div>
  );
}

function StudioPickCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const { addToCart, setPanel } = useStore();

  const add = () => {
    addToCart(product);
    setPanel("cart");
  };

  return (
    <div className={`border border-border bg-background ${compact ? "p-2" : "p-3"}`}>
      <Image
        src={product.image}
        alt={product.name}
        width={400}
        height={400}
        className="aspect-square object-cover"
      />
      <p className="mt-2 font-display text-sm leading-tight">{product.name}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{product.type}</p>
      <p className="mt-1 text-xs font-semibold">{formatPrice(product.price)}</p>
      <Button
        type="button"
        variant="secondary"
        className="mt-2 h-9 w-full rounded-none text-[10px] uppercase tracking-[0.12em]"
        onClick={add}
      >
        + Add to Bag
      </Button>
    </div>
  );
}

function byIds(products: Product[], ids: string[]) {
  return ids.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => Boolean(product));
}

function SourceNote({ source }: { source: AiSource }) {
  return (
    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
      {source === "gemini" ? "✨ Personalised by Gemini AI" : "Offline estimate · connect Gemini for live analysis"}
    </p>
  );
}

/** Downscales the selfie so the upload stays small and fast. */
function toDataUrl(file: File, maxSide = 896): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image."));
    };
    image.src = url;
  });
}

function SkinAnalyzer() {
  const { products, recordAiScan } = useStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<(SkinScanResult & { picks: Product[] }) | null>(null);

  const onUpload = async (file?: File) => {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
    setLoading(true);
    const catalog = toCatalog(products);
    try {
      const image = await toDataUrl(file);
      const scan = await callAiRoute<SkinScanResult>("/api/ai/skin-scan", { image, catalog }, () => fallbackSkinScan(catalog));
      setResult({ ...scan, picks: byIds(products, scan.productIds) });
      recordAiScan();
    } catch {
      setError("We couldn’t read that image — try a clear, well-lit JPEG or PNG.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="eyebrow">Selfie Skin Analyzer</p>
        <h3 className="font-display mt-3 text-3xl leading-none">See your skin, then shop smarter.</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          Upload a well-lit selfie. Gemini reads skin type and hydration, then recommends exact VELMORA products.
        </p>
        <label className="mt-6 flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-border bg-secondary/40 px-4 py-10 text-center">
          <Upload className="size-6 text-primary" />
          <span className="text-sm">Drop a selfie or click to upload</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => onUpload(event.target.files?.[0])}
          />
        </label>
        {preview && (
          <div className="relative mt-4 aspect-[4/5] overflow-hidden bg-secondary">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Uploaded selfie preview" className="h-full w-full object-cover" />
          </div>
        )}
      </div>
      <div className="flex flex-col justify-center">
        {loading && <Analyzing label="Reading texture, tone and hydration…" />}
        {!loading && error && <p className="text-sm text-destructive">{error}</p>}
        {!loading && !result && !error && (
          <p className="text-sm text-muted-foreground">Your analysis will appear here with product matches.</p>
        )}
        {result && (
          <div className="space-y-5">
            <SourceNote source={result.source} />
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Detected skin type</p>
              <p className="mt-1 font-display text-2xl">{result.skinType}</p>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2">
                  <Droplets className="size-4 text-primary" /> Hydration score
                </span>
                <strong>{result.hydration}/100</strong>
              </div>
              <div className="h-2 bg-secondary">
                <div className="h-full bg-primary" style={{ width: `${result.hydration}%` }} />
              </div>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {result.notes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Recommended VELMORA</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {result.picks.map((product) => (
                  <div key={product.id} className="border border-border p-2">
                    <Image src={product.image} alt={product.name} width={400} height={400} className="aspect-square object-cover" />
                    <p className="mt-2 font-display text-sm leading-tight">{product.name}</p>
                    <p className="mt-1 text-xs">{formatPrice(product.price)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RoutineBuilder() {
  const { products, addToCart, setPanel, recordAiScan } = useStore();
  const [concern, setConcern] = useState<"Glow" | "Acne" | "Hydration">("Glow");
  const [budget, setBudget] = useState<"Essential" | "Ritual" | "Luxe">("Ritual");
  const [loading, setLoading] = useState(false);
  const [routine, setRoutine] = useState<{ am: Product[]; pm: Product[]; tip: string; source: AiSource } | null>(null);

  const build = async () => {
    setLoading(true);
    setRoutine(null);
    const catalog = toCatalog(products);
    const result = await callAiRoute<RoutineResult>("/api/ai/routine", { concern, budget, catalog }, () =>
      fallbackRoutine(catalog, concern, budget),
    );
    setRoutine({ am: byIds(products, result.am), pm: byIds(products, result.pm), tip: result.tip, source: result.source });
    recordAiScan();
    setLoading(false);
  };

  const addFullRitual = () => {
    if (!routine) return;
    [...routine.am, ...routine.pm].forEach((product) => addToCart(product));
    setPanel("cart");
  };

  return (
    <div>
      <p className="eyebrow">AM / PM Routine Builder</p>
      <h3 className="font-display mt-3 text-3xl leading-none">A ritual shaped around you.</h3>
      <div className="mt-6 flex flex-wrap gap-6">
        <label className="text-xs text-muted-foreground">
          Skin concern
          <select
            className="mt-1 block border-b border-input bg-transparent py-2 text-sm text-foreground outline-none"
            value={concern}
            onChange={(event) => setConcern(event.target.value as typeof concern)}
          >
            <option>Glow</option>
            <option>Acne</option>
            <option>Hydration</option>
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Budget
          <select
            className="mt-1 block border-b border-input bg-transparent py-2 text-sm text-foreground outline-none"
            value={budget}
            onChange={(event) => setBudget(event.target.value as typeof budget)}
          >
            <option value="Essential">Essential · under ₹1,500</option>
            <option value="Ritual">Ritual · balanced edit</option>
            <option value="Luxe">Luxe · full shelf</option>
          </select>
        </label>
        <Button className="mt-4 h-11 rounded-none px-5 text-xs uppercase tracking-[0.12em] ai-glow-cta" onClick={build}>
          Build my routine
        </Button>
      </div>
      {loading && (
        <div className="mt-6">
          <Analyzing label="Composing your morning & night stack…" />
        </div>
      )}
      {routine && (
        <div className="mt-8 space-y-6">
          <SourceNote source={routine.source} />
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { label: "Morning", items: routine.am },
              { label: "Night", items: routine.pm },
            ].map((block) => (
              <div key={block.label} className="border border-border bg-secondary/30 p-4">
                <p className="text-[10px] uppercase tracking-[0.14em] text-primary">{block.label}</p>
                <ul className="mt-3 space-y-3">
                  {block.items.map((product, index) => (
                    <li
                      key={`${block.label}-${product.id}-${index}`}
                      className="flex flex-wrap items-center gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                    >
                      <span className="text-[10px] text-muted-foreground">0{index + 1}</span>
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={48}
                        height={48}
                        className="size-12 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base leading-tight">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.type}</p>
                        <p className="mt-0.5 text-xs font-semibold">{formatPrice(product.price)}</p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        className="h-8 rounded-none px-3 text-[10px] uppercase tracking-[0.1em]"
                        onClick={() => {
                          addToCart(product);
                          setPanel("cart");
                        }}
                      >
                        + Add to Bag
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{routine.tip}</p>
          <Button
            type="button"
            className="h-11 rounded-none px-6 text-xs uppercase tracking-[0.12em] ai-glow-cta"
            onClick={addFullRitual}
          >
            Add Full Ritual to Bag
          </Button>
        </div>
      )}
    </div>
  );
}

function ShadeMatcher() {
  const { products, recordAiScan } = useStore();
  const [tone, setTone] = useState<"Fair Warm" | "Medium Neutral" | "Deep Cool">("Medium Neutral");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<{ products: Product[]; summary: string; source: AiSource } | null>(null);

  const undertones = useMemo(
    () => [
      { id: "Fair Warm" as const, swatch: "#E8C4A8" },
      { id: "Medium Neutral" as const, swatch: "#C99578" },
      { id: "Deep Cool" as const, swatch: "#8A5A45" },
    ],
    [],
  );

  const analyze = async () => {
    setLoading(true);
    setMatches(null);
    const catalog = toCatalog(products);
    const result = await callAiRoute<ShadeResult>("/api/ai/shades", { tone, catalog }, () => fallbackShades(catalog, tone));
    setMatches({ products: byIds(products, result.productIds), summary: result.summary, source: result.source });
    recordAiScan();
    setLoading(false);
  };

  return (
    <div>
      <p className="eyebrow">Shade & Undertone Matcher</p>
      <h3 className="font-display mt-3 text-3xl leading-none">Colour that knows your undertone.</h3>
      <div className="mt-6 flex flex-wrap gap-3">
        {undertones.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTone(item.id);
              setMatches(null);
            }}
            className={`flex items-center gap-3 border px-4 py-3 text-left text-sm ${tone === item.id ? "border-primary" : "border-border"}`}
          >
            <span className="size-8 rounded-full border border-border" style={{ background: item.swatch }} />
            {item.id}
          </button>
        ))}
      </div>
      <Button className="mt-5 h-11 rounded-none px-5 text-xs uppercase tracking-[0.12em] ai-glow-cta" onClick={analyze}>
        Match my shades
      </Button>
      {loading && (
        <div className="mt-6">
          <Analyzing label="Mapping undertone to VELMORA colour…" />
        </div>
      )}
      {matches && (
        <div className="mt-6 space-y-3">
          <SourceNote source={matches.source} />
          <p className="text-sm text-muted-foreground">{matches.summary}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {matches.products.map((product) => (
              <StudioPickCard key={`${tone}-${product.id}`} product={product} compact />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function IngredientDecoder() {
  const { products, recordAiScan } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<(IngredientResult & { picks: Product[] }) | null>(null);

  const decode = async () => {
    const name = input.trim();
    if (!name) return;
    setLoading(true);
    setResult(null);
    const catalog = toCatalog(products);
    const decoded = await callAiRoute<IngredientResult>("/api/ai/ingredients", { ingredient: name, catalog }, () =>
      fallbackIngredient(catalog, name),
    );
    setResult({ ...decoded, picks: byIds(products, decoded.productIds) });
    recordAiScan();
    setLoading(false);
  };

  const tone =
    result?.verdict === "Gentle"
      ? "text-primary"
      : result?.verdict === "Caution"
        ? "text-amber-800"
        : "text-destructive";

  return (
    <div>
      <p className="eyebrow">Ingredient Decoder</p>
      <h3 className="font-display mt-3 text-3xl leading-none">Paste an ingredient. Know your skin’s answer.</h3>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1 text-xs text-muted-foreground">
          Ingredient name
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="e.g. Niacinamide, Fragrance, Retinol"
            className="mt-1 h-11 w-full border-b border-input bg-transparent text-sm outline-none"
          />
        </label>
        <Button className="h-11 rounded-none px-5 text-xs uppercase tracking-[0.12em]" onClick={decode}>
          Decode
        </Button>
      </div>
      {loading && (
        <div className="mt-6">
          <Analyzing label="Checking sensitive-skin compatibility…" />
        </div>
      )}
      {result && (
        <div className="mt-6 space-y-5">
          <SourceNote source={result.source} />
          <div className="border border-border bg-secondary/30 p-5">
            <p className="font-display text-2xl">{result.name}</p>
            <p className={`mt-2 text-xs uppercase tracking-[0.14em] ${tone}`}>{result.verdict}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{result.detail}</p>
            <p className="mt-3 text-sm">{result.tip}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              VELMORA Recommended Products
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {result.picks.map((product) => (
                <StudioPickCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
