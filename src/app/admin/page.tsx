"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { AdminInsights, ExportButton } from "@/components/admin-insights";
import { downloadCsv, stampedName } from "@/lib/csv";
import { promoLabel, useStore, type PromoCode } from "@/context/store";
import {
  categories,
  formatPrice,
  type BeautyCategory,
  type MockOrder,
  type Product,
} from "@/data/products";

type Tab = "overview" | "products" | "orders" | "insights";

type ProductForm = {
  name: string;
  category: BeautyCategory;
  type: string;
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  tag: string;
  image: string;
  stock: number;
};

const TAG_OPTIONS = ["New", "Bestseller", "Loved", "Everyday", "None"] as const;
const TYPE_CHIPS = ["Lip Colour", "Serum", "Kajal", "Cleanser", "Hair Oil", "Body Cream"] as const;
const STATUSES: MockOrder["status"][] = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

const GALLERY_IMAGES = [
  "/images/product-01.jpg",
  "/images/product-02.jpg",
  "/images/product-03.jpg",
  "/images/product-04.jpg",
  "/images/product-05.jpg",
  "/images/product-06.jpg",
  "/images/product-07.jpg",
  "/images/product-08.jpg",
  "/images/product-09.jpg",
  "/images/product-10.jpg",
  "/images/product-11.jpg",
  "/images/product-12.jpg",
  "/images/hair-oil-bright.jpg",
  "/images/shampoo-editorial.jpg",
  "/images/conditioner-editorial.jpg",
  "/images/hair-serum-bright.jpg",
  "/images/product-17.jpg",
  "/images/product-18.jpg",
  "/images/product-19.jpg",
  "/images/product-20.jpg",
  "/images/product-21.jpg",
  "/images/product-22.jpg",
  "/images/product-23.jpg",
  "/images/product-24.jpg",
] as const;

const emptyForm: ProductForm = {
  name: "",
  category: "Makeup",
  type: "",
  description: "",
  price: 499,
  originalPrice: 599,
  rating: 4.6,
  tag: "New",
  image: "/images/product-01.jpg",
  stock: 20,
};

const STATUS_STYLES: Record<MockOrder["status"], string> = {
  Pending: "border-amber-300 bg-amber-50 text-amber-900",
  Packed: "border-sky-300 bg-sky-50 text-sky-900",
  Shipped: "border-indigo-300 bg-indigo-50 text-indigo-900",
  Delivered: "border-emerald-300 bg-emerald-50 text-emerald-900",
  Cancelled: "border-rose-300 bg-rose-50 text-rose-900",
};

const COPY_NOTES: Record<BeautyCategory, { feel: string; benefits: string[] }> = {
  Makeup: {
    feel: "colour that settles like a second skin",
    benefits: ["Soft, lived-in pigment", "Comfortable through a long day", "A finish that still looks like you"],
  },
  Skincare: {
    feel: "a quiet ritual for skin that wants kindness",
    benefits: ["Cushions without heaviness", "Leaves a calm, dewy feel", "Layers gently under makeup"],
  },
  Haircare: {
    feel: "care that makes hair feel held, not styled into submission",
    benefits: ["Softens without weight", "Adds a quiet shine", "Fits an ordinary wash day"],
  },
  Bodycare: {
    feel: "softness you can feel before you see it",
    benefits: ["Melts in without residue", "Leaves skin touchably smooth", "A scent that stays close"],
  },
};

function luxuryCopy(name: string, category: BeautyCategory) {
  const note = COPY_NOTES[category];
  const title = name.trim() || `This ${category.toLowerCase()} essential`;
  return `${title} is ${note.feel}. Made for the in-between moments — mornings, errands, late light — it belongs in a routine that never asks you to perform. Key benefits: ${note.benefits.join("; ")}.`;
}

function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDay(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function PreviewImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  if (src.startsWith("data:")) {
    return <img src={src} alt={alt} className={className} />;
  }
  return <Image src={src} alt={alt} width={96} height={96} className={className} />;
}

function Sparkline({ values, stroke = "#C69C6D" }: { values: number[]; stroke?: string }) {
  const max = Math.max(...values, 1);
  const width = 92;
  const height = 32;
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
      const y = height - 4 - (value / max) * (height - 8);
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-8 w-[92px]" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" points={points} />
    </svg>
  );
}

export default function AdminPage() {
  const {
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    resetDemoCatalog,
    updateOrderStatus,
    promos,
    addPromo,
    togglePromo,
    aiScans,
  } = useStore();
  const [promoDraft, setPromoDraft] = useState("");
  const [promoPercent, setPromoPercent] = useState(15);
  const [promoMessage, setPromoMessage] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [discount, setDiscount] = useState(17);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<BeautyCategory | "All">("All");
  const [invoice, setInvoice] = useState<MockOrder | null>(null);

  const activeOrders = useMemo(() => orders.filter((order) => order.status !== "Cancelled"), [orders]);

  const salesDays = useMemo(() => {
    const latest =
      activeOrders.reduce<Date | null>((max, order) => {
        const day = parseDay(order.createdAt);
        return !max || day > max ? day : max;
      }, null) ?? new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(latest);
      day.setDate(latest.getDate() - (6 - index));
      const key = dateKey(day);
      const dayOrders = activeOrders.filter((order) => order.createdAt.slice(0, 10) === key);
      return {
        key,
        label: day.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        total: dayOrders.reduce((sum, order) => sum + order.total, 0),
        count: dayOrders.length,
      };
    });
  }, [activeOrders]);

  const categoryShare = useMemo(() => {
    const totals = Object.fromEntries(categories.map((category) => [category.name, 0])) as Record<
      BeautyCategory,
      number
    >;
    for (const order of activeOrders) {
      for (const item of order.items) {
        const product = products.find((entry) => entry.id === item.productId);
        if (!product) continue;
        totals[product.category] += item.price * item.quantity;
      }
    }
    const sum = Object.values(totals).reduce((total, value) => total + value, 0) || 1;
    return categories.map((category) => ({
      name: category.name,
      total: totals[category.name],
      share: Math.round((totals[category.name] / sum) * 100),
    }));
  }, [activeOrders, products]);

  const bestsellers = useMemo(() => {
    const sold = new Map<string, { quantity: number; revenue: number }>();
    for (const order of activeOrders) {
      for (const item of order.items) {
        const current = sold.get(item.productId) ?? { quantity: 0, revenue: 0 };
        sold.set(item.productId, {
          quantity: current.quantity + item.quantity,
          revenue: current.revenue + item.price * item.quantity,
        });
      }
    }
    return [...sold.entries()]
      .map(([id, stats]) => {
        const product = products.find((entry) => entry.id === id);
        return product ? { product, ...stats } : null;
      })
      .filter((entry): entry is { product: Product; quantity: number; revenue: number } => Boolean(entry))
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 3);
  }, [activeOrders, products]);

  const lowStock = products.filter((product) => product.stock < 20);
  const revenue = activeOrders.reduce((sum, order) => sum + order.total, 0);

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatches = categoryFilter === "All" || product.category === categoryFilter;
      const queryMatches =
        !needle || `${product.name} ${product.type} ${product.category} ${product.tag}`.toLowerCase().includes(needle);
      return categoryMatches && queryMatches;
    });
  }, [products, query, categoryFilter]);

  useEffect(() => {
    if (!drawerOpen && !invoice) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setInvoice(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, invoice]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDiscount(Math.round((1 - emptyForm.price / emptyForm.originalPrice) * 100));
    setDrawerOpen(true);
    setTab("products");
  };

  const openEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      type: product.type,
      description: product.description,
      price: product.price,
      originalPrice: product.originalPrice,
      rating: product.rating,
      tag: product.tag || "None",
      image: product.image,
      stock: product.stock,
    });
    const pct =
      product.originalPrice > 0 ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
    setDiscount(Math.max(0, pct));
    setDrawerOpen(true);
    setTab("products");
  };

  const applyDiscount = (mrp: number, percent: number) => {
    const safeMrp = Number.isFinite(mrp) ? Math.max(0, mrp) : 0;
    const safePercent = Number.isFinite(percent) ? Math.min(90, Math.max(0, percent)) : 0;
    setDiscount(safePercent);
    setForm((current) => ({
      ...current,
      originalPrice: safeMrp,
      price: Math.round(safeMrp * (1 - safePercent / 100)),
    }));
  };

  const onUpload = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((current) => ({ ...current, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    const payload = { ...form, tag: form.tag === "None" ? "" : form.tag };
    if (editingId) updateProduct(editingId, payload);
    else addProduct(payload);
    setDrawerOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const restock = (product: Product) => updateProduct(product.id, { stock: product.stock + 25 });

  const exportOrders = () =>
    downloadCsv(
      stampedName("velmora-orders"),
      ["Order ID", "Date", "Customer", "Email", "Phone", "City", "Address", "Status", "Payment", "Items", "Units", "Subtotal (INR)", "Promo code", "Promo discount (INR)", "Glow Points used", "Total (INR)"],
      orders.map((order) => [
        order.id,
        order.createdAt,
        order.customer,
        order.email,
        order.phone ?? "",
        order.city ?? "",
        order.address ?? "",
        order.status,
        order.paymentMethod ?? "",
        order.items.map((item) => `${item.name} x${item.quantity}`).join("; "),
        order.items.reduce((sum, item) => sum + item.quantity, 0),
        order.subtotal ?? order.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        order.promoCode ?? "",
        order.promoDiscount ?? 0,
        order.pointsUsed ?? 0,
        order.total,
      ]),
    );

  return (
    <div className="min-h-screen bg-[#FAF7F5] font-sans text-[#1C1416]">
      <div className="grid min-h-screen md:grid-cols-[248px_1fr]">
        <aside className="sticky top-0 flex h-auto flex-col bg-[#111012] px-5 py-7 text-[#F6EFE8] md:h-screen">
          <Link href="/" className="font-display text-[26px] leading-none tracking-tight text-[#F6EFE8]">
            VELMORA<span className="text-[#C69C6D]">.</span>
          </Link>
          <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#C69C6D]">Executive command</p>
          <nav className="mt-10 space-y-1.5" aria-label="Admin">
            {(
              [
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "products", label: "Catalog", icon: Boxes },
                { id: "orders", label: "Orders & Promos", icon: ClipboardList },
                { id: "insights", label: "Insights & Audience", icon: Users },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    active
                      ? "bg-[#C69C6D]/15 text-[#C69C6D] shadow-[0_0_22px_rgba(198,156,109,0.35)]"
                      : "text-[#F6EFE8]/65 hover:bg-white/5 hover:text-[#F6EFE8]"
                  }`}
                >
                  <span className={`h-4 w-0.5 rounded-full ${active ? "bg-[#C69C6D]" : "bg-transparent"}`} />
                  <Icon className="size-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <Link href="/" className="mt-auto pt-10 text-[10px] uppercase tracking-[0.18em] text-[#C69C6D]">
            ← Storefront
          </Link>
        </aside>

        <main className="px-5 py-8 md:px-10 md:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#A8845A]">VELMORA. command center</p>
              <h1 className="font-display mt-2 text-3xl tracking-tight sm:text-4xl md:text-5xl">
                {tab === "overview"
                  ? "At a glance"
                  : tab === "products"
                    ? "Catalog studio"
                    : tab === "orders"
                      ? "Orders & promos"
                      : "Insights & audience"}
              </h1>
            </div>
            {tab === "orders" && <ExportButton onClick={exportOrders} label="Export CSV Report" />}
            {tab === "products" && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111012] px-5 text-[11px] uppercase tracking-[0.14em] text-[#F6EFE8]"
              >
                <Plus className="size-3.5" /> Add product
              </button>
            )}
          </div>

          {tab === "overview" && (
            <Overview
              revenue={revenue}
              liveOrders={activeOrders.length}
              pending={orders.filter((order) => order.status === "Pending").length}
              skus={products.length}
              scans={aiScans}
              salesDays={salesDays}
              categoryShare={categoryShare}
              bestsellers={bestsellers}
              lowStock={lowStock}
              onRestock={restock}
              recent={[...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 1)}
            />
          )}

          {tab === "products" && (
            <section className="mt-8">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <label className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-2xl border border-[#EAE2DC] bg-white px-3 shadow-sm">
                  <Search className="size-4 text-[#A8845A]" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search the catalog"
                    aria-label="Search products"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </label>
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value as BeautyCategory | "All")}
                  aria-label="Filter by category"
                  className="h-11 rounded-2xl border border-[#EAE2DC] bg-white px-3 text-sm shadow-sm outline-none"
                >
                  <option value="All">All categories</option>
                  {categories.map((category) => (
                    <option key={category.name}>{category.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Reset the demo catalog to the curated 48 formulas?")) resetDemoCatalog();
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#EAE2DC] bg-white px-4 text-[11px] uppercase tracking-[0.12em] shadow-sm"
                >
                  <RotateCcw className="size-3.5" /> Reset demo
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E6DAD3] bg-[#FFFFFF] shadow-[0_16px_40px_rgba(42,33,36,0.07)]">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="border-b border-[#EAE2DC] text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Stock</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleProducts.map((product) => (
                      <tr key={product.id} className="border-b border-[#F3EBE6] last:border-0">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <PreviewImage src={product.image} alt="" className="size-12 rounded-lg object-cover" />
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-[#8A7464]">{product.type || "Formula"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#F6E7E4] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#6E3D45]">
                            {product.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 tabular-nums">{formatPrice(product.price)}</td>
                        <td className="px-4 py-3">
                          <div className="w-28">
                            <div className="flex justify-between text-[10px] tabular-nums text-[#8A7464]">
                              <span>{product.stock}</span>
                              <span>{product.stock < 20 ? "Low" : "Ready"}</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F3EBE6]">
                              <div
                                className={`h-full rounded-full ${product.stock < 20 ? "bg-[#C45B6A]" : "bg-[#C69C6D]"}`}
                                style={{ width: `${Math.min(100, (product.stock / 80) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(product)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2A2124] px-4 text-[11px] font-medium uppercase tracking-[0.1em] text-white"
                            >
                              <Pencil className="size-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Delete “${product.name}”?`)) deleteProduct(product.id);
                              }}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#9C3B4A] px-4 text-[11px] font-medium uppercase tracking-[0.1em] text-white"
                            >
                              <Trash2 className="size-3.5" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!visibleProducts.length && (
                  <p className="px-4 py-10 text-center text-sm text-[#8A7464]">Nothing matches that search.</p>
                )}
              </div>
            </section>
          )}

          {tab === "orders" && (
            <div className="mt-8 space-y-5">
            <PromoManager
              promos={promos}
              draft={promoDraft}
              percent={promoPercent}
              message={promoMessage}
              onDraft={setPromoDraft}
              onPercent={setPromoPercent}
              onCreate={() => {
                const code = promoDraft.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
                const percent = Math.min(80, Math.max(1, Math.round(promoPercent)));
                if (code.length < 4) {
                  setPromoMessage("Use at least 4 letters or numbers.");
                  return;
                }
                if (promos.some((promo) => promo.code === code)) {
                  setPromoMessage("That code is already in the book.");
                  return;
                }
                addPromo({ code, percent, active: true });
                setPromoDraft("");
                setPromoMessage(`${code} is live at ${percent}% off.`);
              }}
              onToggle={togglePromo}
            />
            <section className="overflow-x-auto rounded-2xl border border-[#E6DAD3] bg-[#FFFFFF] shadow-[0_16px_40px_rgba(42,33,36,0.07)]">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-[#EAE2DC] text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Bag</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-[#F3EBE6] align-top last:border-0">
                      <td className="px-4 py-4">
                        <p className="font-display text-xl">{order.id}</p>
                        <p className="text-xs text-[#8A7464]">{order.createdAt}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p>{order.customer}</p>
                        <p className="text-xs text-[#8A7464]">{order.phone || order.email}</p>
                        {(order.city || order.address) && (
                          <p className="mt-1 max-w-[180px] text-xs text-[#8A7464]">
                            {[order.address, order.city].filter(Boolean).join(", ")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs leading-5 text-[#5C514C]">
                        {order.items.slice(0, 3).map((item) => (
                          <p key={`${order.id}-${item.productId}`}>
                            {item.name} × {item.quantity}
                          </p>
                        ))}
                        {order.items.length > 3 && <p>+{order.items.length - 3} more</p>}
                      </td>
                      <td className="px-4 py-4 tabular-nums">
                        {formatPrice(order.total)}
                        {Boolean(order.promoCode || order.pointsUsed) && (
                          <p className="mt-1 text-[10px] text-[#A8845A]">
                            {[order.promoCode, order.pointsUsed ? `${order.pointsUsed} pts used` : ""].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          value={order.status}
                          onChange={(event) => updateOrderStatus(order.id, event.target.value as MockOrder["status"])}
                          className={`rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] outline-none ${STATUS_STYLES[order.status]}`}
                          aria-label={`Status for ${order.id}`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setInvoice(order)}
                          className="text-[11px] uppercase tracking-[0.12em] text-[#A8845A] underline-offset-4 hover:underline"
                        >
                          Preview
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            </div>
          )}

          {tab === "insights" && <AdminInsights />}
        </main>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#111012]/40" onMouseDown={() => setDrawerOpen(false)}>
          <form
            onSubmit={onSubmit}
            onMouseDown={(event) => event.stopPropagation()}
            className="h-full w-full max-w-[440px] overflow-y-auto bg-[#FFFFFF] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#A8845A]">Product drawer</p>
                <h2 className="font-display mt-1 text-2xl sm:text-3xl">{editingId ? "Edit formula" : "New formula"}</h2>
              </div>
              <button type="button" aria-label="Close product drawer" onClick={() => setDrawerOpen(false)}>
                <X className="size-4" />
              </button>
            </div>

            <label className="mt-6 block text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">
              Name
              <input
                required
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAE2DC] bg-white px-3 text-sm normal-case tracking-normal text-[#1C1416] outline-none"
              />
            </label>

            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">Type</p>
              <input
                value={form.type}
                onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAE2DC] bg-white px-3 text-sm outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TYPE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, type: chip }))}
                    className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] ${
                      form.type === chip ? "border-[#111012] bg-[#111012] text-white" : "border-[#EAE2DC] bg-white"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">Tag</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TAG_OPTIONS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, tag }))}
                    className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.1em] ${
                      form.tag === tag ? "border-[#C69C6D] bg-[#C69C6D] text-[#111012]" : "border-[#EAE2DC] bg-white"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">Photo</p>
              <div className="mt-2 overflow-hidden rounded-2xl border border-[#EAE2DC] bg-white">
                <PreviewImage src={form.image} alt="Selected product" className="aspect-square w-full object-cover" />
              </div>
              <label className="mt-3 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#EAE2DC] bg-white px-4 text-[11px] uppercase tracking-[0.12em]">
                <Upload className="size-3.5" /> Upload photo
                <input type="file" accept="image/*" className="hidden" onChange={(event) => onUpload(event.target.files?.[0])} />
              </label>
              <div className="mt-3 grid grid-cols-6 gap-1.5">
                {GALLERY_IMAGES.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, image: src }))}
                    className={`overflow-hidden rounded-md border ${form.image === src ? "border-[#C69C6D] ring-1 ring-[#C69C6D]" : "border-[#EAE2DC]"}`}
                    aria-label={`Choose ${src}`}
                  >
                    <Image src={src} alt="" width={64} height={64} className="aspect-square object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">Description</p>
              <button
                type="button"
                onClick={() =>
                  setForm((current) => ({ ...current, description: luxuryCopy(current.name, current.category) }))
                }
                className="inline-flex items-center gap-1 text-[11px] text-[#A8845A]"
              >
                <Sparkles className="size-3.5" /> Auto-generate luxury copy
              </button>
            </div>
            <textarea
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              rows={5}
              className="mt-2 w-full rounded-xl border border-[#EAE2DC] bg-white px-3 py-2 text-sm leading-relaxed outline-none"
            />

            <label className="mt-4 block text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">
              Category
              <select
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({ ...current, category: event.target.value as BeautyCategory }))
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAE2DC] bg-white px-3 text-sm normal-case tracking-normal outline-none"
              >
                {categories.map((category) => (
                  <option key={category.name}>{category.name}</option>
                ))}
              </select>
            </label>

            <div className="mt-4 rounded-2xl border border-[#EAE2DC] bg-white p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#A8845A]">Auto-discount</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">
                  MRP ₹
                  <input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(event) => applyDiscount(Number(event.target.value), discount)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#EAE2DC] px-2 text-sm tabular-nums normal-case tracking-normal outline-none"
                  />
                </label>
                <label className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">
                  Discount %
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={discount}
                    onChange={(event) => applyDiscount(form.originalPrice, Number(event.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#EAE2DC] px-2 text-sm tabular-nums normal-case tracking-normal outline-none"
                  />
                </label>
              </div>
              <p className="mt-3 text-sm">
                Selling price <strong className="tabular-nums">{formatPrice(form.price)}</strong>
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">
                Rating
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={5}
                  value={form.rating}
                  onChange={(event) => setForm((current) => ({ ...current, rating: Number(event.target.value) }))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#EAE2DC] bg-white px-2 text-sm tabular-nums normal-case outline-none"
                />
              </label>
              <label className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">
                Stock
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(event) => setForm((current) => ({ ...current, stock: Number(event.target.value) }))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#EAE2DC] bg-white px-2 text-sm tabular-nums normal-case outline-none"
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-6 h-12 w-full rounded-full bg-[#111012] text-[11px] uppercase tracking-[0.16em] text-[#F6EFE8]"
            >
              {editingId ? "Save changes" : "Add to catalog"}
            </button>
          </form>
        </div>
      )}

      {invoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111012]/45 px-4" onMouseDown={() => setInvoice(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invoice-title"
            className="w-full max-w-[480px] rounded-2xl border border-[#EAE2DC] bg-white p-6 shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#A8845A]">Invoice preview</p>
                <h2 id="invoice-title" className="font-display mt-1 text-2xl sm:text-3xl">
                  {invoice.id}
                </h2>
              </div>
              <button type="button" aria-label="Close invoice" onClick={() => setInvoice(null)}>
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-4 text-sm">
              {invoice.customer}
              <span className="text-[#8A7464]"> · {invoice.phone || invoice.email}</span>
            </p>
            {(invoice.address || invoice.city) && (
              <p className="mt-1 text-sm text-[#8A7464]">{[invoice.address, invoice.city].filter(Boolean).join(", ")}</p>
            )}
            <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#A8845A]">
              {invoice.paymentMethod || "Demo"} · {invoice.createdAt}
            </p>
            <ul className="mt-5 space-y-2 border-t border-[#EAE2DC] pt-4 text-sm">
              {invoice.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-3">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="tabular-nums">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-[#EAE2DC] pt-4">
              <span className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] ${STATUS_STYLES[invoice.status]}`}>
                {invoice.status}
              </span>
              <strong className="tabular-nums">{formatPrice(invoice.total)}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const cardShell = "rounded-2xl border border-[#E6DAD3] bg-[#FFFFFF] shadow-[0_16px_40px_rgba(42,33,36,0.07)]";

function smoothArea(values: number[]) {
  const width = 640;
  const height = 180;
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => {
    const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
    const y = height - 18 - (value / max) * (height - 42);
    return [x, y] as const;
  });
  let line = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x1, y1] = points[index];
    const [x2, y2] = points[index + 1];
    const mid = (x1 + x2) / 2;
    line += ` C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
  }
  const area = `${line} L ${points[points.length - 1][0]} ${height} L ${points[0][0]} ${height} Z`;
  return { line, area };
}

function Overview({
  revenue,
  liveOrders,
  pending,
  skus,
  scans,
  salesDays,
  categoryShare,
  bestsellers,
  lowStock,
  onRestock,
  recent,
}: {
  revenue: number;
  liveOrders: number;
  pending: number;
  skus: number;
  scans: number;
  salesDays: { label: string; total: number; count: number }[];
  categoryShare: { name: string; total: number; share: number }[];
  bestsellers: { product: Product; quantity: number; revenue: number }[];
  lowStock: Product[];
  onRestock: (product: Product) => void;
  recent: MockOrder[];
}) {
  const chart = smoothArea(salesDays.map((day) => day.total));

  const cards = [
    { label: "Total Revenue ₹", value: formatPrice(revenue), pill: "Excluding cancelled", spark: salesDays.map((day) => day.total) },
    { label: "Live Orders", value: String(liveOrders), pill: `${pending} pending`, spark: salesDays.map((day) => day.count) },
    { label: "Catalog SKUs", value: String(skus), pill: "Active formulas", spark: categoryShare.map((item) => item.share) },
    { label: "AI Studio Scans", value: String(scans), pill: "Recorded in this browser", spark: [scans, scans] },
  ];

  return (
    <div className="mt-8 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className={`${cardShell} p-5`}>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8845A]">{card.label}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="font-display text-4xl tabular-nums leading-none">{card.value}</p>
              <Sparkline values={card.spark.length ? card.spark : [0, 0]} />
            </div>
            <span className="mt-4 inline-flex rounded-full bg-[#F6E7E4] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#6E3D45]">
              {card.pill}
            </span>
          </article>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.8fr]">
        <article className={`${cardShell} p-5`}>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8845A]">Last seven days</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">7-Day Revenue Chart</h2>
          <svg viewBox="0 0 640 180" className="mt-4 h-44 w-full" role="img" aria-label="Seven day revenue chart">
            <defs>
              <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C69C6D" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#C69C6D" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d={chart.area} fill="url(#revenue-fill)" />
            <path d={chart.line} fill="none" stroke="#C69C6D" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <div className="mt-2 grid grid-cols-7 text-center text-[10px] text-[#8A7464]">
            {salesDays.map((day) => (
              <span key={day.label}>
                {day.label}
                <span className="mt-1 block tabular-nums text-[#1C1416]">{day.total ? formatPrice(day.total) : "—"}</span>
              </span>
            ))}
          </div>
        </article>

        <article className={`${cardShell} p-5`}>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8845A]">Share of revenue</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">Category Performance</h2>
          <ul className="mt-5 space-y-3">
            {categoryShare.map((category) => (
              <li key={category.name}>
                <div className="flex justify-between text-xs">
                  <span>{category.name}</span>
                  <span className="tabular-nums text-[#8A7464]">
                    {category.share}% · {formatPrice(category.total)}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F6E7E4]">
                  <div className="h-full rounded-full bg-[#C69C6D]" style={{ width: `${category.share}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <article className={`${cardShell} p-5`}>
        <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8845A]">Top bestsellers</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {bestsellers.map((entry) => (
            <li key={entry.product.id} className="flex items-center gap-3 rounded-xl border border-[#F1E8E2] px-3 py-2">
              <PreviewImage src={entry.product.image} alt="" className="size-12 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{entry.product.name}</p>
                <p className="text-xs text-[#8A7464]">{entry.quantity} sold</p>
              </div>
              <p className="text-sm tabular-nums">{formatPrice(entry.revenue)}</p>
            </li>
          ))}
          {!bestsellers.length && <li className="text-sm text-[#8A7464]">Bestsellers appear after the first live order.</li>}
        </ul>
      </article>

      <article className={`${cardShell} p-5`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8845A]">Inventory watch</p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl">Smart Low-Stock Auto-Restock</h2>
          </div>
          {recent.length > 0 && (
            <p className="text-xs text-[#8A7464]">
              Latest order {recent[0].id} · {recent[0].customer} · <span className="tabular-nums">{formatPrice(recent[0].total)}</span>
            </p>
          )}
        </div>
        {lowStock.length ? (
          <ul className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {lowStock.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F1E8E2] bg-[#FAF7F5] px-3 py-2.5">
                <span className="text-sm">
                  {product.name} <span className="tabular-nums text-[#8A7464]">· {product.stock}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onRestock(product)}
                  className="rounded-full bg-[#111012] px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#F6EFE8]"
                >
                  Auto-restock +25
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[#8A7464]">Every formula is above 20 units. The restock button appears the moment one drops below.</p>
        )}
      </article>
    </div>
  );
}

function PromoManager({
  promos,
  draft,
  percent,
  message,
  onDraft,
  onPercent,
  onCreate,
  onToggle,
}: {
  promos: PromoCode[];
  draft: string;
  percent: number;
  message: string;
  onDraft: (value: string) => void;
  onPercent: (value: number) => void;
  onCreate: () => void;
  onToggle: (code: string) => void;
}) {
  return (
    <section className={`${cardShell} p-5`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A8845A]">Merchandising</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">Luxury Promo Code Manager</h2>
        </div>
        <p className="text-xs text-[#8A7464]">Create and toggle codes like VELMORA15 or GLOW20.</p>
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">
          Code
          <input
            value={draft}
            onChange={(event) => onDraft(event.target.value.toUpperCase())}
            placeholder="VELMORA15"
            className="mt-1.5 h-11 w-44 rounded-xl border border-[#EAE2DC] bg-white px-3 text-sm outline-none"
          />
        </label>
        <label className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">
          Discount %
          <input
            type="number"
            min={1}
            max={80}
            value={percent}
            onChange={(event) => onPercent(Number(event.target.value))}
            className="mt-1.5 h-11 w-28 rounded-xl border border-[#EAE2DC] bg-white px-3 text-sm tabular-nums outline-none"
          />
        </label>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111012] px-5 text-[11px] uppercase tracking-[0.14em] text-[#F6EFE8]"
        >
          <Plus className="size-3.5" /> Create code
        </button>
      </div>
      {message && <p className="mt-3 text-xs text-[#A8845A]">{message}</p>}
      <ul className="mt-5 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {promos.map((promo) => (
          <li key={promo.code} className="flex items-center justify-between gap-3 rounded-xl border border-[#F1E8E2] px-3 py-3">
            <div>
              <p className="font-display text-xl tracking-wide">{promo.code}</p>
              <p className="text-xs text-[#8A7464]">{promoLabel(promo)} · {promo.active ? "Live" : "Paused"}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggle(promo.code)}
              className={`rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] ${
                promo.active ? "bg-[#111012] text-[#F6EFE8]" : "border border-[#EAE2DC] text-[#8A7464]"
              }`}
            >
              {promo.active ? "Pause" : "Activate"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
