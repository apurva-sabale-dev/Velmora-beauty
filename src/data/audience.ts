import { initialProducts, type MockOrder } from "@/data/products";

export const CITIES = ["Pune", "Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata"] as const;

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  passwordHash: string;
  createdAt: string;
  glowPoints: number;
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  city?: string;
  rating: number;
  text: string;
  createdAt: string;
  seed?: boolean;
};

export type ProductStats = { views: number; wishlist: number; cart: number };

export type VisitorRecord = {
  key: string;
  name?: string;
  phone?: string;
  city?: string;
  registered: boolean;
  firstSeen: string;
  lastSeen: string;
  views: Record<string, number>;
  cart: { productId: string; quantity: number }[];
  demo?: boolean;
};

export const GLOW = {
  welcomeBonus: 100,
  earnRate: 0.05,
  maxRedeemShare: 0.5,
} as const;

export const pointsEarnedFor = (paid: number) => Math.floor(paid * GLOW.earnRate);

type Buyer = { name: string; email: string; phone: string; city: string };

const BUYERS: Record<string, Buyer> = {
  c1: { name: "Ananya Mehta", email: "ananya@email.com", phone: "98200 11223", city: "Mumbai" },
  c2: { name: "Riya Kapoor", email: "riya@email.com", phone: "98110 44556", city: "Delhi" },
  c3: { name: "Ishita Rao", email: "ishita@email.com", phone: "98450 77889", city: "Bengaluru" },
  c4: { name: "Meher Shah", email: "meher@email.com", phone: "98250 33445", city: "Ahmedabad" },
  c5: { name: "Sanya Kulkarni", email: "sanya.k@email.com", phone: "98220 55667", city: "Pune" },
  c6: { name: "Aditi Joshi", email: "aditi.j@email.com", phone: "98230 99881", city: "Pune" },
  c7: { name: "Kavya Nair", email: "kavya@email.com", phone: "98470 22334", city: "Bengaluru" },
  c8: { name: "Zoya Khan", email: "zoya@email.com", phone: "98330 66778", city: "Mumbai" },
  c9: { name: "Tara Malhotra", email: "tara@email.com", phone: "98100 88990", city: "Delhi" },
  c10: { name: "Nisha Reddy", email: "nisha@email.com", phone: "98490 12121", city: "Hyderabad" },
  c11: { name: "Rhea Banerjee", email: "rhea.b@email.com", phone: "98300 45612", city: "Kolkata" },
  c12: { name: "Diya Menon", email: "diya.m@email.com", phone: "98400 78123", city: "Chennai" },
  c13: { name: "Simran Gill", email: "simran.g@email.com", phone: "98150 33221", city: "Delhi" },
  c14: { name: "Avni Patil", email: "avni.p@email.com", phone: "98226 71890", city: "Pune" },
  c15: { name: "Kiara D'Souza", email: "kiara.d@email.com", phone: "98201 56789", city: "Mumbai" },
};

const ARCHIVE: [string, string, keyof typeof BUYERS, MockOrder["status"], [string, number][]][] = [
  ["ORD-A001", "2025-01-14", "c5", "Delivered", [["p07", 1], ["p10", 1]]],
  ["ORD-A002", "2025-02-09", "c9", "Delivered", [["p22", 1]]],
  ["ORD-A003", "2025-03-21", "c1", "Delivered", [["p09", 2]]],
  ["ORD-A004", "2025-04-18", "c7", "Delivered", [["p27", 1], ["p46", 1]]],
  ["ORD-A005", "2025-05-11", "c6", "Delivered", [["p20", 2], ["p23", 1]]],
  ["ORD-A006", "2025-06-24", "c8", "Delivered", [["p38", 1], ["p42", 1]]],
  ["ORD-A007", "2025-07-16", "c5", "Delivered", [["p13", 1], ["p41", 1]]],
  ["ORD-A008", "2025-08-29", "c3", "Delivered", [["p30", 1]]],
  ["ORD-A009", "2025-09-12", "c10", "Delivered", [["p28", 1], ["p40", 1]]],
  ["ORD-A010", "2025-10-08", "c2", "Delivered", [["p01", 1], ["p33", 1], ["p02", 1]]],
  ["ORD-A011", "2025-10-19", "c1", "Delivered", [["p35", 1], ["p04", 1]]],
  ["ORD-A012", "2025-10-27", "c6", "Delivered", [["p31", 1], ["p32", 1]]],
  ["ORD-A013", "2025-11-04", "c9", "Delivered", [["p24", 1], ["p19", 1]]],
  ["ORD-A014", "2025-11-13", "c8", "Delivered", [["p12", 1], ["p39", 1]]],
  ["ORD-A015", "2025-12-06", "c4", "Delivered", [["p22", 1], ["p45", 1]]],
  ["ORD-A016", "2026-01-17", "c7", "Delivered", [["p37", 1]]],
  ["ORD-A017", "2026-02-14", "c5", "Delivered", [["p01", 2]]],
  ["ORD-A018", "2026-04-05", "c10", "Delivered", [["p09", 1], ["p27", 1]]],
  ["ORD-A019", "2026-05-22", "c6", "Delivered", [["p46", 2]]],
  ["ORD-A020", "2026-07-03", "c3", "Delivered", [["p38", 1], ["p29", 1]]],
  ["ORD-A021", "2026-08-15", "c2", "Delivered", [["p42", 1], ["p41", 1]]],
  ["ORD-A022", "2026-09-26", "c8", "Delivered", [["p44", 1]]],
  ["ORD-A023", "2026-10-20", "c1", "Delivered", [["p33", 1], ["p36", 1], ["p25", 1]]],
  ["ORD-A024", "2026-11-08", "c5", "Delivered", [["p31", 1], ["p19", 1]]],
  ["ORD-A025", "2026-11-12", "c9", "Shipped", [["p35", 1], ["p06", 1]]],
  ["ORD-A026", "2026-12-12", "c6", "Packed", [["p37", 1], ["p08", 1]]],
  ["ORD-A027", "2026-12-16", "c7", "Pending", [["p24", 1]]],
  ["ORD-A028", "2026-06-11", "c11", "Delivered", [["p38", 1]]],
  ["ORD-A029", "2026-10-24", "c12", "Delivered", [["p19", 1], ["p23", 1]]],
  ["ORD-A030", "2026-11-02", "c13", "Delivered", [["p35", 1]]],
  ["ORD-A031", "2026-12-09", "c14", "Shipped", [["p07", 1]]],
  ["ORD-A032", "2026-12-14", "c15", "Packed", [["p33", 1], ["p04", 1]]],
];

export const archiveOrders: MockOrder[] = ARCHIVE.map(([id, createdAt, buyerKey, status, lines]) => {
  const buyer = BUYERS[buyerKey];
  const items = lines.flatMap(([productId, quantity]) => {
    const product = initialProducts.find((entry) => entry.id === productId);
    return product ? [{ productId, name: product.name, quantity, price: product.price }] : [];
  });
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return {
    id,
    customer: buyer.name,
    email: buyer.email,
    phone: buyer.phone,
    address: "Saved address",
    city: buyer.city,
    paymentMethod: id.charCodeAt(id.length - 1) % 2 ? "UPI" : "Cash on Delivery",
    total,
    status,
    items,
    createdAt,
  };
});

export const demoVisitors: VisitorRecord[] = [
  { key: "demo-v1", name: "Pooja Deshmukh", phone: "98221 30405", city: "Pune", registered: true, firstSeen: "2026-12-02", lastSeen: "2026-12-17", views: { p07: 5, p37: 3 }, cart: [{ productId: "p37", quantity: 1 }], demo: true },
  { key: "demo-v2", city: "Mumbai", registered: false, firstSeen: "2026-12-14", lastSeen: "2026-12-17", views: { p33: 4, p01: 2 }, cart: [{ productId: "p33", quantity: 1 }], demo: true },
  { key: "demo-v3", name: "Neha Iyer", phone: "98450 60708", city: "Bengaluru", registered: true, firstSeen: "2026-11-28", lastSeen: "2026-12-15", views: { p19: 3, p22: 2 }, cart: [{ productId: "p22", quantity: 1 }, { productId: "p45", quantity: 1 }], demo: true },
  { key: "demo-v4", city: "Delhi", registered: false, firstSeen: "2026-12-16", lastSeen: "2026-12-16", views: { p13: 2 }, cart: [], demo: true },
  { key: "demo-v5", name: "Arjun Sethi", phone: "98101 20304", city: "Delhi", registered: true, firstSeen: "2026-12-09", lastSeen: "2026-12-14", views: { p30: 3, p16: 1 }, cart: [], demo: true },
  { key: "demo-v6", city: "Pune", registered: false, firstSeen: "2026-12-17", lastSeen: "2026-12-18", views: { p09: 2 }, cart: [{ productId: "p09", quantity: 1 }], demo: true },
  { key: "demo-v7", name: "Mira Pillai", phone: "98480 90807", city: "Hyderabad", registered: true, firstSeen: "2026-12-05", lastSeen: "2026-12-18", views: { p35: 4, p03: 1 }, cart: [{ productId: "p35", quantity: 1 }], demo: true },
];

export function seedProductStats(): Record<string, ProductStats> {
  return Object.fromEntries(
    initialProducts.map((product, index) => {
      const views = 60 + ((index * 37) % 170);
      return [
        product.id,
        { views, wishlist: Math.round(views * (0.08 + (index % 5) * 0.02)), cart: Math.round(views * (0.14 + (index % 4) * 0.03)) },
      ];
    }),
  );
}

const REVIEW_POOL: { author: string; city: string; rating: number; text: string }[] = [
  { author: "Sanya K.", city: "Pune", rating: 5, text: "Feels genuinely luxurious and lasts through a full workday. Already on my second one." },
  { author: "Zoya K.", city: "Mumbai", rating: 5, text: "Beautiful texture, no heaviness even in Mumbai humidity. The packaging is gorgeous too." },
  { author: "Kavya N.", city: "Bengaluru", rating: 4, text: "Lovely, gentle formula. I wish the size was a little bigger, but the results are worth it." },
  { author: "Tara M.", city: "Delhi", rating: 5, text: "Exactly what I wanted for winter. Soft, calm, and the scent is barely-there." },
  { author: "Nisha R.", city: "Hyderabad", rating: 4, text: "Works quietly and consistently. Took a week to notice, now I can't skip it." },
  { author: "Aditi J.", city: "Pune", rating: 5, text: "Gifted this during Diwali and ended up buying one for myself. Truly special." },
];

export function seedReviews(): Record<string, Review[]> {
  return Object.fromEntries(
    initialProducts.map((product, index) => {
      const first = REVIEW_POOL[index % REVIEW_POOL.length];
      const second = REVIEW_POOL[(index + 2) % REVIEW_POOL.length];
      return [
        product.id,
        [first, second].map((entry, offset) => ({
          id: `seed-${product.id}-${offset}`,
          productId: product.id,
          author: entry.author,
          city: entry.city,
          rating: entry.rating,
          text: entry.text,
          createdAt: `2026-${String(((index + offset * 5) % 11) + 1).padStart(2, "0")}-${String(((index * 3) % 26) + 2).padStart(2, "0")}`,
          seed: true,
        })),
      ];
    }),
  );
}

export async function hashPassword(email: string, password: string) {
  const data = new TextEncoder().encode(`velmora:${email.trim().toLowerCase()}:${password}`);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
