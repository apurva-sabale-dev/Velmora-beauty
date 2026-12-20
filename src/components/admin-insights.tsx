"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AlertTriangle, Download, Eye, MessageCircle, Repeat, ShoppingBag, UserPlus } from "lucide-react";
import { downloadCsv, stampedName } from "@/lib/csv";
import { promoLabel, useStore } from "@/context/store";
import { demoVisitors, type VisitorRecord } from "@/data/audience";
import { formatPrice, type MockOrder, type Product } from "@/data/products";

const cardShell = "rounded-2xl border border-[#E6DAD3] bg-[#FFFFFF] shadow-[0_16px_40px_rgba(42,33,36,0.07)]";
const eyebrow = "text-[10px] uppercase tracking-[0.16em] text-[#A8845A]";
const thClass = "px-4 py-3 font-medium";

type SubTab = "visitors" | "buyers" | "trends";
type TrendMode = "seasonal" | "monthly" | "yearly";

const SEASONS = ["Summer", "Monsoon", "Festive", "Winter"] as const;
const SEASON_NOTES: Record<(typeof SEASONS)[number], string> = {
  Summer: "Mar – May",
  Monsoon: "Jun – Sep",
  Festive: "Oct – Nov",
  Winter: "Dec – Feb",
};

function seasonOf(month: number): (typeof SEASONS)[number] {
  if (month >= 3 && month <= 5) return "Summer";
  if (month >= 6 && month <= 9) return "Monsoon";
  if (month >= 10 && month <= 11) return "Festive";
  return "Winter";
}

function Thumb({ product }: { product: Product }) {
  if (product.image.startsWith("data:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt="" className="size-9 rounded-md object-cover" />;
  }
  return <Image src={product.image} alt="" width={40} height={40} className="size-9 rounded-md object-cover" />;
}

function useAudienceExport() {
  const { visitors, products } = useStore();
  const buyers = useBuyers();
  return () => {
    const bagValue = (cart: VisitorRecord["cart"]) =>
      cart.reduce((sum, entry) => sum + (products.find((item) => item.id === entry.productId)?.price ?? 0) * entry.quantity, 0);
    const buyerRows = buyers.map((buyer) => [
      buyer.name,
      buyer.email,
      buyer.phone ?? "",
      buyer.city,
      buyer.orders >= 2 ? "Repeat buyer" : "New customer",
      buyer.orders,
      buyer.spent,
      buyer.points ?? "",
      buyer.firstOrder,
      buyer.lastOrder,
      "",
    ]);
    const visitorRows = [
      ...visitors.filter((visitor) => visitor.registered || visitor.cart.length || Object.keys(visitor.views).length),
      ...demoVisitors,
    ].map((visitor) => [
      visitor.name ?? "Guest visitor",
      "",
      visitor.phone ?? "",
      visitor.city ?? "",
      visitor.cart.length ? "Abandoned cart" : visitor.registered ? "Registered visitor" : "Browsing guest",
      0,
      0,
      "",
      visitor.firstSeen,
      visitor.lastSeen,
      visitor.cart.length ? bagValue(visitor.cart) : "",
    ]);
    downloadCsv(
      stampedName("velmora-audience"),
      ["Name", "Email", "Phone", "City", "Segment", "Orders", "Total spent (INR)", "Glow Points", "First seen / order", "Last seen / order", "Bag value (INR)"],
      [...buyerRows, ...visitorRows],
    );
  };
}

export function AdminInsights() {
  const [subTab, setSubTab] = useState<SubTab>("visitors");
  const exportAudience = useAudienceExport();

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-full border border-[#E6DAD3] bg-white p-1 shadow-sm" role="tablist">
          {(
            [
              { id: "visitors", label: "A · Viewers & Visitors" },
              { id: "buyers", label: "B · Confirmed Buyers" },
              { id: "trends", label: "C · Trends & Funnel" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subTab === item.id}
              onClick={() => setSubTab(item.id)}
              className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition ${
                subTab === item.id ? "bg-[#111012] text-[#F6EFE8]" : "text-[#8A7464] hover:text-[#1C1416]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <ExportButton onClick={exportAudience} label="Export CSV Report" />
      </div>
      <div className="mt-5">
        {subTab === "visitors" && <VisitorsTab />}
        {subTab === "buyers" && <BuyersTab />}
        {subTab === "trends" && <TrendsTab />}
      </div>
    </section>
  );
}

function useCartValue() {
  const { products } = useStore();
  return (cart: VisitorRecord["cart"]) =>
    cart.reduce((sum, entry) => {
      const product = products.find((item) => item.id === entry.productId);
      return product ? sum + product.price * entry.quantity : sum;
    }, 0);
}

function VisitorsTab() {
  const { visitors, products, productStats, promos } = useStore();
  const cartValue = useCartValue();
  const activePromo = promos.find((promo) => promo.active);

  const rows = useMemo(() => {
    const live = visitors.filter((visitor) => visitor.registered || visitor.cart.length || Object.keys(visitor.views).length);
    return [...live, ...demoVisitors].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
  }, [visitors]);

  const abandoned = rows.filter((visitor) => visitor.cart.length > 0);
  const topViewed = useMemo(
    () =>
      products
        .map((product) => ({ product, views: productStats[product.id]?.views ?? 0 }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 5),
    [products, productStats],
  );

  const mostViewed = (visitor: VisitorRecord) => {
    const [id, count] = Object.entries(visitor.views).sort((a, b) => b[1] - a[1])[0] ?? [];
    const product = products.find((item) => item.id === id);
    return product ? { product, count: count as number } : null;
  };

  const whatsappLink = (visitor: VisitorRecord) => {
    const digits = (visitor.phone ?? "").replace(/\D/g, "").slice(-10);
    const names = visitor.cart
      .map((entry) => products.find((item) => item.id === entry.productId)?.name)
      .filter(Boolean)
      .join(", ");
    const offer = activePromo ? ` Use code ${activePromo.code} for ${promoLabel(activePromo)}, just for you.` : "";
    const text = `Hi ${visitor.name?.split(" ")[0] ?? "there"}, your Velmora bag is still waiting: ${names}.${offer} ✨`;
    return `https://wa.me/91${digits}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Tracked visitors" value={String(rows.length)} note={`${rows.filter((row) => row.registered).length} registered`} />
        <Kpi label="Abandoned carts" value={String(abandoned.length)} note={formatPrice(abandoned.reduce((sum, row) => sum + cartValue(row.cart), 0)) + " waiting"} />
        <Kpi
          label="Product views"
          value={Object.values(productStats).reduce((sum, stats) => sum + stats.views, 0).toLocaleString("en-IN")}
          note="Quick-view opens, all time"
        />
      </div>

      <article className={`${cardShell} p-5`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={eyebrow}>Recover revenue</p>
            <h2 className="font-display mt-1 inline-flex items-center gap-2 text-2xl sm:text-3xl">
              <AlertTriangle className="size-5 text-[#C45B6A]" /> Abandoned Cart Alerts
            </h2>
          </div>
          <p className="text-xs text-[#8A7464]">
            Added to bag, no order yet{activePromo ? ` · offer uses ${activePromo.code}` : ""}
          </p>
        </div>
        {abandoned.length ? (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {abandoned.map((visitor) => (
              <li key={visitor.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F1E8E2] bg-[#FDF8F6] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {visitor.name ?? "Guest visitor"} <span className="font-normal text-[#8A7464]">· {visitor.city ?? "Unknown city"}</span>
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#8A7464]">
                    {visitor.cart.reduce((sum, entry) => sum + entry.quantity, 0)} items · {formatPrice(cartValue(visitor.cart))} · last seen {visitor.lastSeen}
                  </p>
                </div>
                {visitor.phone ? (
                  <a
                    href={whatsappLink(visitor)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2A2124] px-4 text-[10px] uppercase tracking-[0.12em] text-white"
                  >
                    <MessageCircle className="size-3.5" /> Send discount
                  </a>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.12em] text-[#8A7464]">Guest · no contact</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[#8A7464]">No waiting bags right now.</p>
        )}
      </article>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_0.7fr]">
        <article className={`${cardShell} overflow-x-auto`}>
          <div className="px-5 pt-5">
            <p className={eyebrow}>Audience</p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl">Viewers & Visitors</h2>
          </div>
          <table className="mt-4 w-full min-w-[760px] text-left text-sm">
            <thead className="border-y border-[#EAE2DC] text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">
              <tr>
                <th className={thClass}>Visitor</th>
                <th className={thClass}>City</th>
                <th className={thClass}>Most viewed</th>
                <th className={thClass}>Views</th>
                <th className={thClass}>Bag</th>
                <th className={thClass}>Last seen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((visitor) => {
                const top = mostViewed(visitor);
                const views = Object.values(visitor.views).reduce((sum, count) => sum + count, 0);
                return (
                  <tr key={visitor.key} className="border-b border-[#F3EBE6] last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{visitor.name ?? "Guest visitor"}</p>
                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] ${
                          visitor.registered ? "bg-[#F7EFEA] text-[#9E7656]" : "bg-[#F3EBE6] text-[#8A7464]"
                        }`}
                      >
                        {visitor.registered ? "Registered" : "Browsing guest"}
                      </span>
                      {!visitor.demo && <span className="ml-1.5 text-[9px] uppercase tracking-[0.12em] text-[#C45B6A]">● this browser</span>}
                    </td>
                    <td className="px-4 py-3">{visitor.city ?? "—"}</td>
                    <td className="px-4 py-3">
                      {top ? (
                        <span className="flex items-center gap-2">
                          <Thumb product={top.product} />
                          <span className="max-w-[160px] truncate text-xs">{top.product.name}</span>
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{views}</td>
                    <td className="px-4 py-3">
                      {visitor.cart.length ? (
                        <span className="rounded-full border border-rose-300 bg-rose-50 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-rose-900">
                          {formatPrice(cartValue(visitor.cart))} waiting
                        </span>
                      ) : (
                        <span className="text-xs text-[#8A7464]">Empty</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#8A7464]">{visitor.lastSeen}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </article>

        <article className={`${cardShell} p-5`}>
          <p className={eyebrow}>Attention</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">Most Viewed</h2>
          <ol className="mt-4 space-y-3">
            {topViewed.map(({ product, views }, index) => (
              <li key={product.id} className="flex items-center gap-3">
                <span className="w-4 text-xs tabular-nums text-[#A8845A]">{index + 1}</span>
                <Thumb product={product} />
                <span className="min-w-0 flex-1 truncate text-sm">{product.name}</span>
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-[#8A7464]">
                  <Eye className="size-3" /> {views}
                </span>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </div>
  );
}

type BuyerRow = {
  key: string;
  name: string;
  email: string;
  phone?: string;
  city: string;
  orders: number;
  spent: number;
  firstOrder: string;
  lastOrder: string;
  points?: number;
};

function useBuyers() {
  const { orders, customers } = useStore();
  return useMemo(() => {
    const active = orders.filter((order) => order.status !== "Cancelled");
    const map = new Map<string, BuyerRow>();
    for (const order of [...active].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      const key = (order.email || order.customer).toLowerCase();
      const row = map.get(key);
      if (!row) {
        map.set(key, {
          key,
          name: order.customer,
          email: order.email,
          phone: order.phone,
          city: order.city || "",
          orders: 1,
          spent: order.total,
          firstOrder: order.createdAt,
          lastOrder: order.createdAt,
        });
      } else {
        row.orders += 1;
        row.spent += order.total;
        row.lastOrder = order.createdAt;
        row.city = order.city || row.city;
        row.phone = order.phone || row.phone;
      }
    }
    for (const row of map.values()) {
      const account = customers.find((customer) => customer.email === row.key);
      if (account) {
        row.points = account.glowPoints;
        row.city = row.city || account.city;
      }
      row.city = row.city || "Unspecified";
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [orders, customers]);
}

function BuyersTab() {
  const buyers = useBuyers();
  const repeat = buyers.filter((buyer) => buyer.orders >= 2);
  const revenue = buyers.reduce((sum, buyer) => sum + buyer.spent, 0);
  const orderCount = buyers.reduce((sum, buyer) => sum + buyer.orders, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Paying customers" value={String(buyers.length)} note={`${orderCount} confirmed orders`} />
        <Kpi label="Repeat buyers" value={String(repeat.length)} note={`${Math.round((repeat.length / Math.max(1, buyers.length)) * 100)}% loyalty rate`} />
        <Kpi label="New customers" value={String(buyers.length - repeat.length)} note="One order so far" />
        <Kpi label="Avg. order value" value={formatPrice(Math.round(revenue / Math.max(1, orderCount)))} note="Excluding cancelled" />
      </div>
      <article className={`${cardShell} overflow-x-auto`}>
        <div className="px-5 pt-5">
          <p className={eyebrow}>Revenue</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">Confirmed Buyers</h2>
        </div>
        <table className="mt-4 w-full min-w-[860px] text-left text-sm">
          <thead className="border-y border-[#EAE2DC] text-[10px] uppercase tracking-[0.14em] text-[#8A7464]">
            <tr>
              <th className={thClass}>Customer</th>
              <th className={thClass}>City</th>
              <th className={thClass}>Total orders</th>
              <th className={thClass}>Total spent</th>
              <th className={thClass}>First / last order</th>
              <th className={thClass}>Loyalty</th>
            </tr>
          </thead>
          <tbody>
            {buyers.map((buyer) => (
              <tr key={buyer.key} className="border-b border-[#F3EBE6] last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{buyer.name}</p>
                  <p className="text-xs text-[#8A7464]">{buyer.phone || buyer.email}</p>
                </td>
                <td className="px-4 py-3">{buyer.city}</td>
                <td className="px-4 py-3 tabular-nums">{buyer.orders}</td>
                <td className="px-4 py-3 font-display text-lg tabular-nums">{formatPrice(buyer.spent)}</td>
                <td className="px-4 py-3 text-xs text-[#8A7464]">
                  {buyer.firstOrder}
                  <br />
                  {buyer.lastOrder}
                </td>
                <td className="px-4 py-3">
                  {buyer.orders >= 2 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2A2124] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#F6EFE8]">
                      <Repeat className="size-3" /> Repeat buyer · {buyer.orders}×
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F7EFEA] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#9E7656]">
                      <UserPlus className="size-3" /> New customer
                    </span>
                  )}
                  {buyer.points !== undefined && (
                    <p className="mt-1 text-[10px] text-[#8A7464]">{buyer.points} Glow Points</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </div>
  );
}

function TrendsTab() {
  const { orders, productStats, visitors } = useStore();
  const buyers = useBuyers();
  const [mode, setMode] = useState<TrendMode>("seasonal");
  const active = useMemo(() => orders.filter((order) => order.status !== "Cancelled"), [orders]);

  const series = useMemo(() => {
    const monthOf = (order: MockOrder) => Number(order.createdAt.slice(5, 7));
    if (mode === "seasonal") {
      return SEASONS.map((season) => {
        const list = active.filter((order) => seasonOf(monthOf(order)) === season);
        return { label: season, note: SEASON_NOTES[season], total: list.reduce((sum, order) => sum + order.total, 0), count: list.length };
      });
    }
    if (mode === "yearly") {
      const years = [...new Set(active.map((order) => order.createdAt.slice(0, 4)))].sort();
      return years.map((year) => {
        const list = active.filter((order) => order.createdAt.startsWith(year));
        return { label: year, note: `${list.length} orders`, total: list.reduce((sum, order) => sum + order.total, 0), count: list.length };
      });
    }
    const latest = active.reduce((max, order) => (order.createdAt > max ? order.createdAt : max), "0000-00");
    const [year, month] = latest.slice(0, 7).split("-").map(Number);
    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(year, month - 1 - (11 - index), 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const list = active.filter((order) => order.createdAt.startsWith(key));
      return {
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        note: String(date.getFullYear()).slice(2),
        total: list.reduce((sum, order) => sum + order.total, 0),
        count: list.length,
      };
    });
  }, [active, mode]);

  const max = Math.max(...series.map((item) => item.total), 1);
  const peak = series.reduce((best, item) => (item.total > best.total ? item : best), series[0]);

  const funnel = useMemo(() => {
    const views = Object.values(productStats).reduce((sum, stats) => sum + stats.views, 0);
    const carts = Object.values(productStats).reduce((sum, stats) => sum + stats.cart, 0);
    const purchased = active.reduce((sum, order) => sum + order.items.reduce((total, item) => total + item.quantity, 0), 0);
    return [
      { label: "Views", value: views, icon: Eye },
      { label: "Added to cart", value: carts, icon: ShoppingBag },
      { label: "Purchased", value: purchased, icon: Repeat },
    ];
  }, [productStats, active]);

  const cities = useMemo(() => {
    const cityByEmail = new Map(buyers.map((buyer) => [buyer.key, buyer.city]));
    const table = new Map<string, { revenue: number; orders: number; visitors: number }>();
    const bump = (city: string, patch: Partial<{ revenue: number; orders: number; visitors: number }>) => {
      const row = table.get(city) ?? { revenue: 0, orders: 0, visitors: 0 };
      table.set(city, {
        revenue: row.revenue + (patch.revenue ?? 0),
        orders: row.orders + (patch.orders ?? 0),
        visitors: row.visitors + (patch.visitors ?? 0),
      });
    };
    for (const order of active) {
      bump(order.city || cityByEmail.get((order.email || order.customer).toLowerCase()) || "Unspecified", { revenue: order.total, orders: 1 });
    }
    for (const visitor of [...visitors, ...demoVisitors]) {
      if (visitor.city) bump(visitor.city, { visitors: 1 });
    }
    return [...table.entries()].map(([city, row]) => ({ city, ...row })).sort((a, b) => b.revenue - a.revenue);
  }, [active, visitors, buyers]);
  const cityTotal = cities.reduce((sum, row) => sum + row.revenue, 0) || 1;

  return (
    <div className="space-y-5">
      <article className={`${cardShell} p-5`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={eyebrow}>Seasonality</p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl">Revenue Trends</h2>
            {peak && peak.total > 0 && (
              <p className="mt-1 text-xs text-[#8A7464]">
                Peak: <strong className="text-[#1C1416]">{peak.label}</strong> · {formatPrice(peak.total)}
              </p>
            )}
          </div>
          <div className="inline-flex rounded-full border border-[#E6DAD3] p-1">
            {(["seasonal", "monthly", "yearly"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`rounded-full px-4 py-1.5 text-[10px] uppercase tracking-[0.12em] ${
                  mode === value ? "bg-[#111012] text-[#F6EFE8]" : "text-[#8A7464]"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 flex h-56 items-end gap-2 border-b border-[#EAE2DC] md:gap-3">
          {series.map((item) => (
            <div key={`${item.label}-${item.note}`} className="flex h-full flex-1 flex-col justify-end">
              <span className="mb-1 text-center text-[10px] tabular-nums text-[#8A7464]">
                {item.total ? `₹${(item.total / 1000).toFixed(1)}k` : ""}
              </span>
              <div
                className={`w-full rounded-t-lg ${item === peak && item.total > 0 ? "bg-[#9E7656]" : "bg-[#E3CFBE]"}`}
                style={{ height: `${Math.max(2, (item.total / max) * 85)}%` }}
                title={`${item.label}: ${formatPrice(item.total)} · ${item.count} orders`}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2 md:gap-3">
          {series.map((item) => (
            <div key={`${item.label}-${item.note}-label`} className="flex-1 text-center">
              <p className="text-[11px] text-[#1C1416]">{item.label}</p>
              <p className="text-[9px] uppercase tracking-[0.1em] text-[#8A7464]">{item.note}</p>
            </div>
          ))}
        </div>
      </article>

      <div className="grid gap-5 lg:grid-cols-2">
        <article className={`${cardShell} p-5`}>
          <p className={eyebrow}>Conversion</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">Product Attention Funnel</h2>
          <div className="mt-5 space-y-4">
            {funnel.map((stage, index) => {
              const Icon = stage.icon;
              const width = (stage.value / Math.max(1, funnel[0].value)) * 100;
              const step = index ? Math.round((stage.value / Math.max(1, funnel[index - 1].value)) * 1000) / 10 : null;
              return (
                <div key={stage.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon className="size-3.5 text-[#9E7656]" /> {stage.label}
                    </span>
                    <span className="tabular-nums text-[#8A7464]">
                      {stage.value.toLocaleString("en-IN")}
                      {step !== null && ` · ${step}% of previous`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-9 overflow-hidden rounded-xl bg-[#F7EFEA]">
                    <div
                      className="h-full rounded-xl bg-gradient-to-r from-[#C69C6D] to-[#9E7656]"
                      style={{ width: `${Math.max(3, width)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-[#8A7464]">
            Overall view-to-purchase rate{" "}
            <strong className="text-[#1C1416]">
              {Math.round((funnel[2].value / Math.max(1, funnel[0].value)) * 1000) / 10}%
            </strong>
          </p>
        </article>

        <article className={`${cardShell} p-5`}>
          <p className={eyebrow}>Location</p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl">City-Wise Breakdown</h2>
          <ul className="mt-5 space-y-3">
            {cities.map((row) => (
              <li key={row.city}>
                <div className="flex justify-between text-xs">
                  <span>{row.city}</span>
                  <span className="tabular-nums text-[#8A7464]">
                    {formatPrice(row.revenue)} · {row.orders} orders · {row.visitors} visitors
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F7EFEA]">
                  <div className="h-full rounded-full bg-[#9E7656]" style={{ width: `${(row.revenue / cityTotal) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}

export function ExportButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111012] px-5 text-[11px] uppercase tracking-[0.14em] text-[#F6EFE8]"
    >
      <Download className="size-3.5" /> {label}
    </button>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className={`${cardShell} p-5`}>
      <p className={eyebrow}>{label}</p>
      <p className="font-display mt-3 text-4xl tabular-nums leading-none">{value}</p>
      <span className="mt-3 inline-flex rounded-full bg-[#F7EFEA] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#9E7656]">
        {note}
      </span>
    </article>
  );
}
