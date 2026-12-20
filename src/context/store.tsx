"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  initialOrders,
  initialProducts,
  type BeautyCategory,
  type MockOrder,
  type PaymentMethod,
  type Product,
} from "@/data/products";
import {
  GLOW,
  archiveOrders,
  hashPassword,
  pointsEarnedFor,
  seedProductStats,
  seedReviews,
  type Customer,
  type ProductStats,
  type Review,
  type VisitorRecord,
} from "@/data/audience";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import {
  bumpCounter,
  loadOrders,
  loadProducts,
  loadReviews,
  mergeOrders,
  mergeReviews,
  removeProduct,
  resetProducts,
  saveOrder,
  saveOrderStatus,
  saveProduct,
  saveReview,
} from "@/lib/cloud";

const CLOUD_POLL_MS = 5000;

function authMessage(message: string) {
  if (/already registered|already been registered/i.test(message)) {
    return "An account with this email already exists. Try signing in.";
  }
  if (/invalid login credentials/i.test(message)) return "That email and password don’t match.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email first — check your inbox.";
  if (/password/i.test(message)) return message;
  return "We couldn’t reach our sign-in service. Please try again.";
}

const COMMERCE_VERSION = "2";

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function sortOrders(orders: MockOrder[]) {
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const SEED_ORDERS = sortOrders([...initialOrders, ...archiveOrders]);

const SYNCED_KEYS = [
  "velmora-admin-orders",
  "velmora-promos",
  "velmora-customers",
  "velmora-admin-products",
  "velmora-reviews",
];

function usePersist(key: string, value: unknown, hydrated: boolean, ownWrites: RefObject<Map<string, string>>) {
  useEffect(() => {
    if (!hydrated) return;
    const raw = typeof value === "number" ? String(value) : JSON.stringify(value);
    ownWrites.current.set(key, raw);
    window.localStorage.setItem(key, raw);
  }, [key, value, hydrated, ownWrites]);
}

function parseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
};

export type AuthResult = { ok: true } | { ok: false; error: string };

export type OrderQuote = {
  subtotal: number;
  promo: PromoCode | null;
  promoDiscount: number;
  pointsUsed: number;
  total: number;
  pointsEarned: number;
};

export type PublicCustomer = Omit<Customer, "passwordHash">;

export type CheckoutDetails = {
  customer: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: PaymentMethod;
  paymentId?: string;
};

type CartEntry = { productId: string; quantity: number; variant?: string };

export type PromoCode = {
  code: string;
  percent: number;
  active: boolean;
  flat?: number;
};

export const NEWSLETTER_CODE = "VELMORA10";

const INITIAL_PROMOS: PromoCode[] = [
  { code: NEWSLETTER_CODE, percent: 10, active: true },
  { code: "VELMORA15", percent: 15, active: true },
  { code: "GLOW20", percent: 20, active: true },
  { code: "GLOW100", percent: 0, flat: 100, active: true },
];

export const FREE_SHIPPING_THRESHOLD = 499;

export function promoLabel(promo: PromoCode) {
  return promo.flat ? `₹${promo.flat} off` : `${promo.percent}% off`;
}

function readPromos(raw: string | null): PromoCode[] {
  const promos = parsePromos(raw);
  const missing = INITIAL_PROMOS.filter((seed) => !promos.some((promo) => promo.code === seed.code));
  return [...promos, ...missing.map((promo) => ({ ...promo }))];
}

function parsePromos(raw: string | null): PromoCode[] {
  if (!raw) return INITIAL_PROMOS.map((promo) => ({ ...promo }));
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_PROMOS.map((promo) => ({ ...promo }));
    const promos = parsed.filter(
      (item): item is PromoCode =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as PromoCode).code === "string" &&
        Number.isFinite((item as PromoCode).percent) &&
        typeof (item as PromoCode).active === "boolean",
    );
    return promos;
  } catch {
    return INITIAL_PROMOS.map((promo) => ({ ...promo }));
  }
}

const REQUIRED_CATEGORIES: BeautyCategory[] = ["Makeup", "Skincare", "Haircare", "Bodycare"];
const CATALOG_SIZE = 48;
const PER_CATEGORY = 12;

function isValidProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Partial<Product>;
  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.category === "string" &&
    typeof product.type === "string" &&
    typeof product.description === "string" &&
    typeof product.price === "number" &&
    typeof product.image === "string" &&
    Number.isFinite(product.price)
  );
}

/** Prefer saved catalog only when every category still has a healthy demo set. */
function resolveCatalog(saved: unknown): Product[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return initialProducts.map((product) => ({ ...product }));
  }

  const products = saved.filter(isValidProduct);
  if (products.length === 0) {
    return initialProducts.map((product) => ({ ...product }));
  }

  const counts = Object.fromEntries(REQUIRED_CATEGORIES.map((category) => [category, 0])) as Record<
    BeautyCategory,
    number
  >;
  for (const product of products) {
    if (REQUIRED_CATEGORIES.includes(product.category as BeautyCategory)) {
      counts[product.category as BeautyCategory] += 1;
    }
  }

  const uneven = REQUIRED_CATEGORIES.some((category) => counts[category] !== PER_CATEGORY);
  const uniqueImages = new Set(products.map((product) => product.image)).size;
  if (products.length !== CATALOG_SIZE || uneven || uniqueImages !== products.length) {
    return initialProducts.map((product) => ({ ...product }));
  }

  return products;
}

type StoreContextValue = {
  products: Product[];
  orders: MockOrder[];
  cart: CartEntry[];
  wishlist: string[];
  panel: "cart" | "wishlist" | null;
  checkoutDone: boolean;
  checkoutStep: "bag" | "details";
  setPanel: (panel: "cart" | "wishlist" | null) => void;
  setCheckoutDone: (done: boolean) => void;
  setCheckoutStep: (step: "bag" | "details") => void;
  addToCart: (product: Product, quantity?: number, variant?: string) => void;
  changeQuantity: (productId: string, amount: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  resetDemoCatalog: () => void;
  placeOrder: (details: CheckoutDetails & { promoCode?: string; usePoints?: boolean }) => MockOrder | null;
  updateOrderStatus: (id: string, status: MockOrder["status"]) => void;
  promos: PromoCode[];
  addPromo: (promo: PromoCode) => void;
  togglePromo: (code: string) => void;
  aiScans: number;
  recordAiScan: () => void;
  currentCustomer: PublicCustomer | null;
  customers: PublicCustomer[];
  register: (input: RegisterInput) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  authOpen: boolean;
  authIntent: "checkout" | null;
  openAuth: (intent?: "checkout" | null) => void;
  closeAuth: () => void;
  reviews: Record<string, Review[]>;
  addReview: (productId: string, rating: number, text: string, author?: string) => void;
  productStats: Record<string, ProductStats>;
  trackView: (productId: string) => void;
  visitors: VisitorRecord[];
  quoteOrder: (promoCode?: string, usePoints?: boolean) => OrderQuote;
  hydrated: boolean;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<MockOrder[]>(SEED_ORDERS);
  const [customerRecords, setCustomerRecords] = useState<Customer[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState("guest");
  const [visitorMap, setVisitorMap] = useState<Record<string, VisitorRecord>>({});
  const [reviews, setReviews] = useState<Record<string, Review[]>>(seedReviews);
  const [productStats, setProductStats] = useState<Record<string, ProductStats>>(seedProductStats);
  const [authOpen, setAuthOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState<"checkout" | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [panel, setPanel] = useState<"cart" | "wishlist" | null>(null);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"bag" | "details">("bag");
  const [promos, setPromos] = useState<PromoCode[]>(INITIAL_PROMOS);
  const [aiScans, setAiScans] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCart: unknown = JSON.parse(window.localStorage.getItem("velmora-cart") ?? "[]");
        const savedWishlist: unknown = JSON.parse(window.localStorage.getItem("velmora-wishlist") ?? "[]");
        const rawProducts = window.localStorage.getItem("velmora-admin-products");
        const savedProducts: unknown = rawProducts ? JSON.parse(rawProducts) : null;
        const rawOrders = window.localStorage.getItem("velmora-admin-orders");
        const savedOrders: unknown = rawOrders ? JSON.parse(rawOrders) : null;
        const savedScans = Number(window.localStorage.getItem("velmora-ai-scans"));
        setPromos(readPromos(window.localStorage.getItem("velmora-promos")));
        if (Number.isFinite(savedScans) && savedScans >= 0) setAiScans(savedScans);
        if (Array.isArray(savedCart)) {
          setCart(
            savedCart.filter(
              (item): item is CartEntry =>
                typeof item?.productId === "string" && Number.isFinite(item?.quantity) && item.quantity > 0,
            ),
          );
        }
        if (Array.isArray(savedWishlist)) {
          setWishlist(savedWishlist.filter((item): item is string => typeof item === "string"));
        }
        setProducts(resolveCatalog(savedProducts));
        const archiveIds = new Set(archiveOrders.map((order) => order.id));
        const migrated = window.localStorage.getItem("velmora-commerce-version") === COMMERCE_VERSION;
        if (Array.isArray(savedOrders) && savedOrders.length) {
          const kept = (savedOrders as MockOrder[]).filter((order) => !archiveIds.has(order.id));
          setOrders(migrated ? (savedOrders as MockOrder[]) : sortOrders([...kept, ...archiveOrders]));
        }
        window.localStorage.setItem("velmora-commerce-version", COMMERCE_VERSION);

        const savedCustomers = parseJson<unknown>(window.localStorage.getItem("velmora-customers"), []);
        if (Array.isArray(savedCustomers)) setCustomerRecords(savedCustomers as Customer[]);
        setSessionId(window.localStorage.getItem("velmora-session"));
        let id = window.localStorage.getItem("velmora-visitor-id");
        if (!id) {
          id = `guest-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
          window.localStorage.setItem("velmora-visitor-id", id);
        }
        setVisitorId(id);
        const savedVisitors = parseJson<unknown>(window.localStorage.getItem("velmora-visitors"), {});
        if (savedVisitors && typeof savedVisitors === "object" && !Array.isArray(savedVisitors)) {
          setVisitorMap(savedVisitors as Record<string, VisitorRecord>);
        }
        const savedReviews = parseJson<unknown>(window.localStorage.getItem("velmora-reviews"), null);
        if (savedReviews && typeof savedReviews === "object") setReviews(savedReviews as Record<string, Review[]>);
        const savedStats = parseJson<unknown>(window.localStorage.getItem("velmora-product-stats"), null);
        if (savedStats && typeof savedStats === "object") setProductStats(savedStats as Record<string, ProductStats>);
      } catch {
        window.localStorage.removeItem("velmora-cart");
        window.localStorage.removeItem("velmora-wishlist");
        window.localStorage.removeItem("velmora-admin-products");
        window.localStorage.removeItem("velmora-admin-orders");
        setProducts(initialProducts.map((product) => ({ ...product })));
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const cloudCatalog = useRef(false);

  useEffect(() => {
    if (!hydrated || !supabase) return;
    let cancelled = false;
    const syncOrders = async () => {
      const cloudOrders = await loadOrders();
      if (!cancelled && cloudOrders) setOrders((current) => mergeOrders(current, cloudOrders));
    };
    const syncReviews = async () => {
      const cloudReviews = await loadReviews();
      if (!cancelled && cloudReviews) setReviews((current) => mergeReviews(current, cloudReviews));
    };
    void (async () => {
      const cloudProducts = await loadProducts();
      if (!cancelled && cloudProducts?.length) {
        cloudCatalog.current = true;
        setProducts(cloudProducts);
      }
    })();
    void syncOrders();
    void syncReviews();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void syncOrders();
    }, CLOUD_POLL_MS);
    const onFocus = () => {
      void syncOrders();
      void syncReviews();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [hydrated]);

  const ownWrites = useRef(new Map<string, string>());
  usePersist("velmora-cart", cart, hydrated, ownWrites);
  usePersist("velmora-wishlist", wishlist, hydrated, ownWrites);
  usePersist("velmora-admin-products", products, hydrated, ownWrites);
  usePersist("velmora-admin-orders", orders, hydrated, ownWrites);
  usePersist("velmora-promos", promos, hydrated, ownWrites);
  usePersist("velmora-ai-scans", aiScans, hydrated, ownWrites);
  usePersist("velmora-customers", customerRecords, hydrated, ownWrites);
  usePersist("velmora-reviews", reviews, hydrated, ownWrites);
  usePersist("velmora-product-stats", productStats, hydrated, ownWrites);

  useEffect(() => {
    if (!hydrated) return;
    if (sessionId) window.localStorage.setItem("velmora-session", sessionId);
    else window.localStorage.removeItem("velmora-session");
  }, [sessionId, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const apply = (key: string, raw: string) => {
      const value = parseJson<unknown>(raw, null);
      if (key === "velmora-admin-orders" && Array.isArray(value)) setOrders(value as MockOrder[]);
      if (key === "velmora-promos") setPromos(readPromos(raw));
      if (key === "velmora-customers" && Array.isArray(value)) setCustomerRecords(value as Customer[]);
      if (key === "velmora-admin-products") {
        const synced = Array.isArray(value) ? value.filter(isValidProduct) : [];
        setProducts(cloudCatalog.current && synced.length ? synced : resolveCatalog(value));
      }
      if (key === "velmora-reviews" && value && typeof value === "object") setReviews(value as Record<string, Review[]>);
    };
    const seen = new Map(SYNCED_KEYS.map((key) => [key, window.localStorage.getItem(key)]));
    const poll = () => {
      for (const key of SYNCED_KEYS) {
        const raw = window.localStorage.getItem(key);
        if (raw === null || raw === seen.get(key)) continue;
        seen.set(key, raw);
        if (raw !== ownWrites.current.get(key)) apply(key, raw);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key && SYNCED_KEYS.includes(event.key)) poll();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") poll();
    };
    const timer = window.setInterval(poll, 2500);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hydrated]);

  const currentRecord = useMemo(
    () => customerRecords.find((customer) => customer.id === sessionId) ?? null,
    [customerRecords, sessionId],
  );
  const currentCustomer = useMemo<PublicCustomer | null>(() => {
    if (!currentRecord) return null;
    const { passwordHash: _hash, ...rest } = currentRecord;
    void _hash;
    return rest;
  }, [currentRecord]);
  const customers = useMemo<PublicCustomer[]>(
    () =>
      customerRecords.map((record) => {
        const { passwordHash: _hash, ...rest } = record;
        void _hash;
        return rest;
      }),
    [customerRecords],
  );
  const visitorKey = currentRecord?.id ?? visitorId;

  const touchVisitor = useCallback(
    (key: string, patch: (record: VisitorRecord) => VisitorRecord) => {
      setVisitorMap((current) => {
        const base: VisitorRecord = current[key] ?? {
          key,
          registered: false,
          firstSeen: today(),
          lastSeen: today(),
          views: {},
          cart: [],
        };
        return { ...current, [key]: patch({ ...base, lastSeen: today() }) };
      });
    },
    [],
  );

  const liveVisitorMap = useMemo(() => {
    const base: VisitorRecord = visitorMap[visitorKey] ?? {
      key: visitorKey,
      registered: false,
      firstSeen: today(),
      lastSeen: today(),
      views: {},
      cart: [],
    };
    return {
      ...visitorMap,
      [visitorKey]: {
        ...base,
        registered: Boolean(currentRecord),
        name: currentRecord?.name ?? base.name,
        phone: currentRecord?.phone ?? base.phone,
        city: currentRecord?.city ?? base.city,
        cart: cart.map((entry) => ({ ...entry })),
      },
    };
  }, [visitorMap, visitorKey, currentRecord, cart]);

  const bumpStat = useCallback((productId: string, field: keyof ProductStats) => {
    setProductStats((current) => {
      const stats = current[productId] ?? { views: 0, wishlist: 0, cart: 0 };
      return { ...current, [productId]: { ...stats, [field]: stats[field] + 1 } };
    });
  }, []);

  const trackView = useCallback(
    (productId: string) => {
      bumpStat(productId, "views");
      void bumpCounter(productId, "view_count");
      touchVisitor(visitorKey, (record) => ({
        ...record,
        views: { ...record.views, [productId]: (record.views[productId] ?? 0) + 1 },
      }));
    },
    [bumpStat, touchVisitor, visitorKey],
  );

  const addToCart = useCallback((product: Product, quantity = 1, variant?: string) => {
    const amount = Math.max(1, Math.floor(quantity));
    bumpStat(product.id, "cart");
    void bumpCounter(product.id, "cart_count");
    setCheckoutDone(false);
    setCheckoutStep("bag");
    setCart((current) =>
      current.some((entry) => entry.productId === product.id)
        ? current.map((entry) =>
            entry.productId === product.id
              ? { ...entry, quantity: entry.quantity + amount, variant: variant ?? entry.variant }
              : entry,
          )
        : [...current, { productId: product.id, quantity: amount, ...(variant ? { variant } : {}) }],
    );
  }, [bumpStat]);

  const changeQuantity = useCallback((productId: string, amount: number) => {
    setCart((current) =>
      current
        .map((entry) => (entry.productId === productId ? { ...entry, quantity: entry.quantity + amount } : entry))
        .filter((entry) => entry.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((current) => current.filter((entry) => entry.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      if (!wishlist.includes(productId)) bumpStat(productId, "wishlist");
      setWishlist((current) =>
        current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
      );
    },
    [wishlist, bumpStat],
  );

  const addProduct = useCallback((product: Omit<Product, "id">) => {
    const created = { ...product, id: `p${Date.now().toString(36)}` };
    setProducts((current) => [created, ...current]);
    void saveProduct(created);
  }, []);

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      const existing = products.find((item) => item.id === id);
      setProducts((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
      if (existing) void saveProduct({ ...existing, ...patch, id });
    },
    [products],
  );

  const deleteProduct = useCallback((id: string) => {
    setProducts((current) => current.filter((item) => item.id !== id));
    void removeProduct(id);
  }, []);

  const resetDemoCatalog = useCallback(() => {
    setProducts(initialProducts.map((product) => ({ ...product })));
    void resetProducts(initialProducts.map((product) => product.id));
  }, []);

  const quoteOrder = useCallback(
    (promoCode?: string, usePoints?: boolean): OrderQuote => {
      const subtotal = cart.reduce((sum, entry) => {
        const product = products.find((item) => item.id === entry.productId);
        return product ? sum + product.price * entry.quantity : sum;
      }, 0);
      const code = promoCode?.trim().toUpperCase();
      const promo = code ? promos.find((item) => item.code === code && item.active) ?? null : null;
      const promoDiscount = promo
        ? Math.min(subtotal, promo.flat ? promo.flat : Math.round((subtotal * promo.percent) / 100))
        : 0;
      const afterPromo = subtotal - promoDiscount;
      const available = currentRecord?.glowPoints ?? 0;
      const pointsUsed = usePoints ? Math.min(available, Math.floor(afterPromo * GLOW.maxRedeemShare)) : 0;
      const total = Math.max(0, afterPromo - pointsUsed);
      return { subtotal, promo, promoDiscount, pointsUsed, total, pointsEarned: pointsEarnedFor(total) };
    },
    [cart, products, promos, currentRecord],
  );

  const placeOrder = useCallback(
    (details: CheckoutDetails & { promoCode?: string; usePoints?: boolean }) => {
      if (!cart.length || !currentRecord) return null;
      const quote = quoteOrder(details.promoCode, details.usePoints);
      const items = cart.flatMap((entry) => {
        const product = products.find((item) => item.id === entry.productId);
        if (!product) return [];
        return [
          {
            productId: product.id,
            name: entry.variant ? `${product.name} (${entry.variant})` : product.name,
            quantity: entry.quantity,
            price: product.price,
          },
        ];
      });
      if (!items.length) return null;

      const stamp = new Date();
      const order: MockOrder = {
        id: `ORD-${stamp.getFullYear().toString().slice(2)}${String(stamp.getMonth() + 1).padStart(2, "0")}${String(stamp.getDate()).padStart(2, "0")}-${stamp
          .getTime()
          .toString(36)
          .slice(-4)
          .toUpperCase()}`,
        customer: details.customer.trim(),
        email: currentRecord.email,
        phone: details.phone.trim(),
        address: details.address.trim(),
        city: details.city.trim(),
        paymentMethod: details.paymentMethod,
        total: quote.total,
        status: "Pending",
        items,
        createdAt: today(),
        customerId: currentRecord.id,
        subtotal: quote.subtotal,
        promoCode: quote.promo?.code,
        promoDiscount: quote.promoDiscount,
        pointsUsed: quote.pointsUsed,
        pointsEarned: quote.pointsEarned,
        paymentId: details.paymentId,
      };

      setOrders((current) => [order, ...current]);
      void saveOrder(order);
      setCustomerRecords((current) =>
        current.map((customer) =>
          customer.id === currentRecord.id
            ? { ...customer, glowPoints: customer.glowPoints - quote.pointsUsed + quote.pointsEarned }
            : customer,
        ),
      );
      setCheckoutDone(true);
      setCheckoutStep("bag");
      setCart([]);
      return order;
    },
    [cart, products, currentRecord, quoteOrder],
  );

  const moveVisitorCart = useCallback((fromKey: string) => {
    setVisitorMap((current) =>
      current[fromKey] ? { ...current, [fromKey]: { ...current[fromKey], cart: [] } } : current,
    );
  }, []);

  /** Mirrors a Supabase user into the local profile that holds Glow Points, then opens the session. */
  const adoptUser = useCallback((user: User) => {
    const meta = user.user_metadata ?? {};
    const email = (user.email ?? "").toLowerCase();
    setCustomerRecords((current) => {
      const existing = current.find((customer) => customer.id === user.id || customer.email === email);
      const profile: Customer = {
        id: user.id,
        name: String(meta.full_name ?? existing?.name ?? email.split("@")[0]),
        email,
        phone: String(meta.phone ?? existing?.phone ?? ""),
        city: String(meta.city ?? existing?.city ?? ""),
        passwordHash: "",
        createdAt: existing?.createdAt ?? (user.created_at ?? new Date().toISOString()).slice(0, 10),
        glowPoints: existing?.glowPoints ?? GLOW.welcomeBonus,
      };
      return existing
        ? current.map((customer) => (customer === existing ? profile : customer))
        : [...current, profile];
    });
    setSessionId(user.id);
  }, []);

  useEffect(() => {
    if (!hydrated || !supabase) return;
    const client = supabase;
    void client.auth.getSession().then(({ data }) => {
      if (data.session?.user) adoptUser(data.session.user);
      else setSessionId(null);
    });
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") setSessionId(null);
      else if (session?.user && (event === "SIGNED_IN" || event === "USER_UPDATED")) adoptUser(session.user);
    });
    return () => data.subscription.unsubscribe();
  }, [hydrated, adoptUser]);

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      const name = input.name.trim();
      if (name.length < 2) return { ok: false, error: "Please share your full name." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "That email doesn’t look quite right." };
      if (input.password.length < 6) return { ok: false, error: "Choose a password of at least 6 characters." };
      if (input.phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Add a 10-digit phone number." };
      if (!input.city.trim()) return { ok: false, error: "Tell us your city." };
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: input.password,
          options: { data: { full_name: name, phone: input.phone.trim(), city: input.city.trim() } },
        });
        if (error) return { ok: false, error: authMessage(error.message) };
        if (!data.user || data.user.identities?.length === 0) {
          return { ok: false, error: "An account with this email already exists. Try signing in." };
        }
        if (!data.session) {
          return { ok: false, error: "Almost there — confirm your email from the link we sent, then sign in." };
        }
        moveVisitorCart(visitorKey);
        adoptUser(data.user);
        return { ok: true };
      }
      if (customerRecords.some((customer) => customer.email === email)) {
        return { ok: false, error: "An account with this email already exists. Try signing in." };
      }
      const record: Customer = {
        id: `cust-${Date.now().toString(36)}`,
        name,
        email,
        phone: input.phone.trim(),
        city: input.city.trim(),
        passwordHash: await hashPassword(email, input.password),
        createdAt: today(),
        glowPoints: GLOW.welcomeBonus,
      };
      setCustomerRecords((current) => [...current, record]);
      moveVisitorCart(visitorKey);
      setSessionId(record.id);
      return { ok: true };
    },
    [customerRecords, moveVisitorCart, visitorKey, adoptUser],
  );

  const login = useCallback(
    async (emailInput: string, password: string): Promise<AuthResult> => {
      const email = emailInput.trim().toLowerCase();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user) return { ok: false, error: authMessage(error?.message ?? "") };
        moveVisitorCart(visitorKey);
        adoptUser(data.user);
        return { ok: true };
      }
      const record = customerRecords.find((customer) => customer.email === email);
      if (!record || record.passwordHash !== (await hashPassword(email, password))) {
        return { ok: false, error: "That email and password don’t match." };
      }
      moveVisitorCart(visitorKey);
      setSessionId(record.id);
      return { ok: true };
    },
    [customerRecords, moveVisitorCart, visitorKey, adoptUser],
  );

  const logout = useCallback(() => {
    moveVisitorCart(visitorKey);
    setSessionId(null);
    if (supabase) void supabase.auth.signOut();
  }, [moveVisitorCart, visitorKey]);

  const openAuth = useCallback((intent: "checkout" | null = null) => {
    setAuthIntent(intent);
    setAuthOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setAuthOpen(false);
    setAuthIntent(null);
  }, []);

  const addReview = useCallback(
    (productId: string, rating: number, text: string, author?: string) => {
      const score = Math.min(5, Math.max(1, Math.round(rating)));
      const body = text.trim();
      if (!body) return;
      const liveCount = (reviews[productId] ?? []).filter((review) => !review.seed).length;
      const review: Review = {
        id: crypto.randomUUID(),
        productId,
        author: currentRecord?.name ?? (author?.trim() || "Guest"),
        city: currentRecord?.city,
        rating: score,
        text: body,
        createdAt: today(),
      };
      setReviews((current) => ({ ...current, [productId]: [review, ...(current[productId] ?? [])] }));
      void saveReview(review);
      const product = products.find((item) => item.id === productId);
      if (!product) return;
      const weight = 10 + liveCount;
      const rated = { ...product, rating: Math.round(((product.rating * weight + score) / (weight + 1)) * 10) / 10 };
      setProducts((current) => current.map((item) => (item.id === productId ? { ...item, rating: rated.rating } : item)));
      void saveProduct(rated);
    },
    [reviews, currentRecord, products],
  );

  const visitors = useMemo(() => Object.values(liveVisitorMap), [liveVisitorMap]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("velmora-visitors", JSON.stringify(liveVisitorMap));
  }, [liveVisitorMap, hydrated]);

  const updateOrderStatus = useCallback((id: string, status: MockOrder["status"]) => {
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, status } : order)));
    void saveOrderStatus(id, status);
  }, []);

  const addPromo = useCallback((promo: PromoCode) => {
    const code = promo.code.trim().toUpperCase();
    if (!code) return;
    setPromos((current) =>
      current.some((item) => item.code === code) ? current : [{ ...promo, code, active: true }, ...current],
    );
  }, []);

  const togglePromo = useCallback((code: string) => {
    setPromos((current) => current.map((promo) => (promo.code === code ? { ...promo, active: !promo.active } : promo)));
  }, []);

  const recordAiScan = useCallback(() => {
    setAiScans((current) => current + 1);
  }, []);

  const value = useMemo(
    () => ({
      products,
      orders,
      cart,
      wishlist,
      panel,
      checkoutDone,
      checkoutStep,
      setPanel,
      setCheckoutDone,
      setCheckoutStep,
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      addProduct,
      updateProduct,
      deleteProduct,
      resetDemoCatalog,
      placeOrder,
      updateOrderStatus,
      promos,
      addPromo,
      togglePromo,
      aiScans,
      recordAiScan,
      currentCustomer,
      customers,
      register,
      login,
      logout,
      authOpen,
      authIntent,
      openAuth,
      closeAuth,
      reviews,
      addReview,
      productStats,
      trackView,
      visitors,
      quoteOrder,
      hydrated,
    }),
    [
      hydrated,
      currentCustomer,
      customers,
      register,
      login,
      logout,
      authOpen,
      authIntent,
      openAuth,
      closeAuth,
      reviews,
      addReview,
      productStats,
      trackView,
      visitors,
      quoteOrder,
      products,
      orders,
      cart,
      wishlist,
      panel,
      checkoutDone,
      checkoutStep,
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      addProduct,
      updateProduct,
      deleteProduct,
      resetDemoCatalog,
      placeOrder,
      updateOrderStatus,
      promos,
      addPromo,
      togglePromo,
      aiScans,
      recordAiScan,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
