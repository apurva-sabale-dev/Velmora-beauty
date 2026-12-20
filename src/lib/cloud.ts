import { initialProducts, type BeautyCategory, type MockOrder, type PaymentMethod, type Product } from "@/data/products";
import type { Review } from "@/data/audience";
import { supabase } from "@/lib/supabase";

type ProductRow = {
  id: string;
  name: string;
  category: string;
  sub_category: string | null;
  type: string | null;
  tag: string | null;
  price: number | string;
  mrp: number | string | null;
  description: string | null;
  image: string | null;
  benefits: unknown;
  ingredients: string | null;
  how_to_use: string | null;
  stock: number | null;
  rating: number | string | null;
  view_count: number | null;
  cart_count: number | null;
  created_at?: string;
};

type OrderRow = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  city: string | null;
  address: string | null;
  items: unknown;
  total: number | string;
  payment_method: string | null;
  status: string;
  created_at: string;
};

type ReviewRow = {
  id: string;
  product_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

const STATUSES: MockOrder["status"][] = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];
const bundled = new Map(initialProducts.map((product) => [product.id, product]));

function warn(action: string, error: { message?: string } | null) {
  if (error) console.warn(`[supabase] ${action} failed:`, error.message ?? error);
}

const num = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/* ---------- products ---------- */

export function productToRow(product: Product): Omit<ProductRow, "created_at" | "view_count" | "cart_count"> {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    sub_category: product.type,
    type: product.type,
    tag: product.tag,
    price: product.price,
    mrp: product.originalPrice,
    description: product.description,
    image: product.image,
    benefits: { shades: product.shades ?? null, sizes: product.sizes ?? null },
    ingredients: null,
    how_to_use: null,
    stock: product.stock,
    rating: product.rating,
  };
}

function rowToProduct(row: ProductRow): Product {
  const local = bundled.get(row.id);
  const extras = row.benefits && typeof row.benefits === "object" ? (row.benefits as Record<string, unknown>) : {};
  const list = (value: unknown, fallback?: string[]) =>
    Array.isArray(value) && value.every((item) => typeof item === "string") ? (value as string[]) : fallback;
  const price = num(row.price);
  return {
    id: row.id,
    name: row.name,
    category: row.category as BeautyCategory,
    type: row.sub_category ?? row.type ?? local?.type ?? "",
    description: row.description ?? local?.description ?? "",
    price,
    originalPrice: num(row.mrp, price),
    rating: num(row.rating, local?.rating ?? 4.5),
    tag: row.tag ?? local?.tag ?? "",
    image: row.image ?? local?.image ?? "",
    stock: num(row.stock, local?.stock ?? 0),
    shades: list(extras.shades, local?.shades),
    sizes: list(extras.sizes, local?.sizes),
  };
}

/** Loads the catalog, seeding the bundled 48 products the first time the table is empty. */
export async function loadProducts(): Promise<Product[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("products").select("*").order("id");
  if (error) return warn("load products", error), null;
  if (data.length) return (data as ProductRow[]).map(rowToProduct);

  const { error: seedError } = await supabase.from("products").upsert(initialProducts.map(productToRow));
  if (seedError) return warn("seed products", seedError), null;
  return initialProducts.map((product) => ({ ...product }));
}

export async function saveProduct(product: Product) {
  if (!supabase) return;
  const { error } = await supabase.from("products").upsert(productToRow(product));
  warn("save product", error);
}

export async function removeProduct(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from("products").delete().eq("id", id);
  warn("delete product", error);
}

export async function resetProducts(keepIds: string[]) {
  if (!supabase) return;
  const { error } = await supabase.from("products").upsert(initialProducts.map(productToRow));
  warn("reset products", error);
  const { error: pruneError } = await supabase.from("products").delete().not("id", "in", `(${keepIds.join(",")})`);
  warn("prune products", pruneError);
}

export async function bumpCounter(id: string, column: "view_count" | "cart_count") {
  if (!supabase) return;
  const { data, error } = await supabase.from("products").select(column).eq("id", id).maybeSingle();
  if (error || !data) return warn(`read ${column}`, error);
  const current = num((data as Record<string, unknown>)[column]);
  const { error: updateError } = await supabase.from("products").update({ [column]: current + 1 }).eq("id", id);
  warn(`bump ${column}`, updateError);
}

/* ---------- orders ---------- */

function orderToRow(order: MockOrder): OrderRow {
  return {
    id: order.id,
    customer_name: order.customer,
    customer_email: order.email,
    customer_phone: order.phone ?? null,
    city: order.city ?? null,
    address: order.address ?? null,
    items: order.items,
    total: order.total,
    payment_method: order.paymentMethod ?? null,
    status: order.status,
    created_at: new Date().toISOString(),
  };
}

function rowToOrder(row: OrderRow): MockOrder {
  const items = Array.isArray(row.items) ? (row.items as MockOrder["items"]) : [];
  return {
    id: row.id,
    customer: row.customer_name,
    email: row.customer_email,
    phone: row.customer_phone ?? undefined,
    address: row.address ?? undefined,
    city: row.city ?? undefined,
    paymentMethod: (row.payment_method as PaymentMethod | null) ?? undefined,
    total: num(row.total),
    status: STATUSES.includes(row.status as MockOrder["status"]) ? (row.status as MockOrder["status"]) : "Pending",
    items,
    createdAt: row.created_at.slice(0, 10),
  };
}

export async function loadOrders(): Promise<MockOrder[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (error) return warn("load orders", error), null;
  return (data as OrderRow[]).map(rowToOrder);
}

export async function saveOrder(order: MockOrder) {
  if (!supabase) return;
  const { error } = await supabase.from("orders").insert(orderToRow(order));
  warn("save order", error);
}

export async function saveOrderStatus(id: string, status: MockOrder["status"]) {
  if (!supabase) return;
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  warn("update order status", error);
}

/** Cloud rows win on shared fields; local-only extras (points, promo, payment id) and local-only orders are kept. */
export function mergeOrders(local: MockOrder[], cloud: MockOrder[]) {
  const byId = new Map(local.map((order) => [order.id, order]));
  const merged = cloud.map((order) => ({ ...byId.get(order.id), ...order, createdAt: byId.get(order.id)?.createdAt ?? order.createdAt }));
  const cloudIds = new Set(cloud.map((order) => order.id));
  return [...merged, ...local.filter((order) => !cloudIds.has(order.id))].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

/* ---------- reviews ---------- */

function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    productId: row.product_id,
    author: row.user_name,
    rating: row.rating,
    text: row.comment,
    createdAt: row.created_at.slice(0, 10),
  };
}

export async function loadReviews(): Promise<Review[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
  if (error) return warn("load reviews", error), null;
  return (data as ReviewRow[]).map(rowToReview);
}

export async function saveReview(review: Review) {
  if (!supabase) return;
  const { error } = await supabase.from("reviews").insert({
    id: review.id,
    product_id: review.productId,
    user_name: review.author,
    rating: review.rating,
    comment: review.text,
    created_at: new Date().toISOString(),
  });
  warn("save review", error);
}

export function mergeReviews(local: Record<string, Review[]>, cloud: Review[]) {
  const next: Record<string, Review[]> = {};
  const cloudIds = new Set(cloud.map((review) => review.id));
  for (const [productId, list] of Object.entries(local)) {
    next[productId] = list.filter((review) => !cloudIds.has(review.id));
  }
  for (const review of cloud) {
    next[review.productId] = [review, ...(next[review.productId] ?? [])];
  }
  for (const productId of Object.keys(next)) {
    next[productId].sort((a, b) => Number(Boolean(a.seed)) - Number(Boolean(b.seed)) || b.createdAt.localeCompare(a.createdAt));
  }
  return next;
}
