export type BeautyCategory = "Makeup" | "Skincare" | "Haircare" | "Bodycare";

export type Product = {
  id: string;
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
  shades?: string[];
  sizes?: string[];
};

export type CategoryInfo = {
  name: BeautyCategory;
  count: string;
  note: string;
  image: string;
};

export const IMG = {
  campaign: "/images/velmora-campaign.jpg",
  makeup: "/images/velmora-makeup.jpg",
  skincare: "/images/velmora-skincare.jpg",
  hairBody: "/images/velmora-hair-body.jpg",
  hairOil: "/images/hair-oil-editorial.jpg",
  shampoo: "/images/shampoo-editorial.jpg",
  conditioner: "/images/conditioner-editorial.jpg",
  hairSerum: "/images/hair-serum-editorial.jpg",
} as const;

export const skincareImage = IMG.skincare;
export const hairBodyImage = IMG.hairBody;

export const categories: CategoryInfo[] = [
  { name: "Makeup", count: "01 — 06", note: "Colour that feels like you", image: "/images/product-02.jpg" },
  { name: "Skincare", count: "07 — 12", note: "A little more skin love", image: IMG.skincare },
  { name: "Haircare", count: "13 — 18", note: "Good hair, gentle days", image: IMG.hairOil },
  { name: "Bodycare", count: "19 — 24", note: "Make room for softness", image: "/images/product-20.jpg" },
];

export const subcategories: Record<BeautyCategory, string[]> = {
  Makeup: ["Lipsticks", "Blush", "Skin Tint", "Eyes", "Lip Gloss"],
  Skincare: ["Serums", "Cleansers", "Moisturizers", "SPF", "Masks", "Toners"],
  Haircare: ["Oils", "Shampoo", "Conditioner", "Serum", "Masks", "Scalp"],
  Bodycare: ["Lotions", "Wash", "Scrubs", "Butters", "Hands", "Oils"],
};

export const initialProducts: Product[] = [
  { id: "p01", name: "Rosewood Satin Lip Colour", category: "Makeup", type: "Lipsticks", description: "A soft satin lip colour that melts into a lived-in rosewood flush.", price: 549, originalPrice: 699, rating: 4.8, tag: "Bestseller", image: "/images/product-01.jpg", stock: 42, shades: ["Rosewood", "Nude Chai", "Berry Silk"] },
  { id: "p02", name: "Petal Flush Cream Blush", category: "Makeup", type: "Blush", description: "Creamy petal pigment for a natural, candlelit flush.", price: 499, originalPrice: 599, rating: 4.7, tag: "Loved", image: "/images/product-02.jpg", stock: 38 },
  { id: "p03", name: "Bare Glow Skin Tint", category: "Makeup", type: "Skin Tint", description: "Weightless tint that evens tone while keeping skin luminous.", price: 799, originalPrice: 999, rating: 4.6, tag: "New", image: "/images/product-03.jpg", stock: 55 },
  { id: "p04", name: "Velvet Kiss Lip Glaze", category: "Makeup", type: "Lip Gloss", description: "A cushiony glaze with soft shine and a velvet finish.", price: 399, originalPrice: 499, rating: 4.5, tag: "Everyday", image: "/images/product-04.jpg", stock: 61 },
  { id: "p05", name: "Soft Focus Kajal", category: "Makeup", type: "Eyes", description: "Smudge-ready kajal for a soft, editorial lash line.", price: 349, originalPrice: 399, rating: 4.7, tag: "Bestseller", image: "/images/product-05.jpg", stock: 70 },
  { id: "p06", name: "Rose Veil Setting Powder", category: "Makeup", type: "Skin Tint", description: "A whisper-light powder that soft-sets without flattening glow.", price: 649, originalPrice: 799, rating: 4.4, tag: "Soft matte", image: "/images/product-06.jpg", stock: 33 },
  { id: "p07", name: "Dewdrop Barrier Serum", category: "Skincare", type: "Serums", description: "A dewy barrier serum that cushions skin with lasting hydration.", price: 699, originalPrice: 899, rating: 4.9, tag: "Bestseller", image: "/images/product-07.jpg", stock: 48 },
  { id: "p08", name: "Cloud Soft Daily Cream", category: "Skincare", type: "Moisturizers", description: "Airy daily cream that leaves skin cloud-soft and calm.", price: 599, originalPrice: 749, rating: 4.8, tag: "Fan favourite", image: "/images/product-08.jpg", stock: 52 },
  { id: "p09", name: "Sun Veil SPF 50", category: "Skincare", type: "SPF", description: "Invisible SPF 50 veil that plays kindly under makeup.", price: 649, originalPrice: 799, rating: 4.6, tag: "Daily essential", image: "/images/product-09.jpg", stock: 60 },
  { id: "p10", name: "Petal Milk Gentle Cleanser", category: "Skincare", type: "Cleansers", description: "Milky cleanser that dissolves the day without stripping skin.", price: 449, originalPrice: 549, rating: 4.7, tag: "Gentle", image: "/images/product-10.jpg", stock: 58 },
  { id: "p11", name: "Stillwater Rose Toner", category: "Skincare", type: "Toners", description: "A rose-kissed toner that refreshes and rebalances.", price: 499, originalPrice: 599, rating: 4.5, tag: "Fresh pick", image: "/images/product-11.jpg", stock: 44 },
  { id: "p12", name: "Overnight Petal Mask", category: "Skincare", type: "Masks", description: "A night mask that restores softness while you sleep.", price: 749, originalPrice: 899, rating: 4.8, tag: "Night ritual", image: "/images/product-12.jpg", stock: 29 },
  { id: "p13", name: "Nourish & Nestle Hair Oil", category: "Haircare", type: "Oils", description: "A nourishing oil blend for soft, nestled strands.", price: 549, originalPrice: 699, rating: 4.8, tag: "Bestseller", image: "/images/hair-oil-bright.jpg", stock: 46 },
  { id: "p14", name: "Silk Reset Shampoo", category: "Haircare", type: "Shampoo", description: "Gentle cleanse that resets hair to a silky baseline.", price: 499, originalPrice: 599, rating: 4.6, tag: "Gentle cleanse", image: IMG.shampoo, stock: 50 },
  { id: "p15", name: "Soft Wave Conditioner", category: "Haircare", type: "Conditioner", description: "Conditioner that softens and encourages easy waves.", price: 499, originalPrice: 599, rating: 4.7, tag: "Soft touch", image: IMG.conditioner, stock: 47 },
  { id: "p16", name: "Gloss Hour Hair Serum", category: "Haircare", type: "Serum", description: "A finishing serum for glass-like shine without weight.", price: 599, originalPrice: 749, rating: 4.5, tag: "Shine on", image: "/images/hair-serum-bright.jpg", stock: 36 },
  { id: "p17", name: "Sunday Repair Hair Mask", category: "Haircare", type: "Masks", description: "Weekly repair mask for deeply restored softness.", price: 699, originalPrice: 849, rating: 4.8, tag: "Weekly ritual", image: "/images/product-17.jpg", stock: 31 },
  { id: "p18", name: "Calm Tides Scalp Tonic", category: "Haircare", type: "Scalp", description: "A calming tonic that soothes the scalp between washes.", price: 649, originalPrice: 799, rating: 4.4, tag: "New", image: "/images/product-18.jpg", stock: 28 },
  { id: "p19", name: "Rosewater Body Soufflé", category: "Bodycare", type: "Lotions", description: "Whipped rosewater soufflé that melts into soft skin.", price: 599, originalPrice: 749, rating: 4.9, tag: "Bestseller", image: "/images/product-19.jpg", stock: 40 },
  { id: "p20", name: "Cloud Nine Body Wash", category: "Bodycare", type: "Wash", description: "A cloud-soft wash for everyday sensory calm.", price: 399, originalPrice: 499, rating: 4.6, tag: "Daily delight", image: "/images/product-20.jpg", stock: 65 },
  { id: "p21", name: "Sugar Petal Body Polish", category: "Bodycare", type: "Scrubs", description: "Gentle sugar polish that leaves skin petal-smooth.", price: 549, originalPrice: 649, rating: 4.5, tag: "Smooth skin", image: "/images/product-21.jpg", stock: 34 },
  { id: "p22", name: "Velvet Bloom Body Butter", category: "Bodycare", type: "Butters", description: "Rich body butter that blooms into lasting softness.", price: 699, originalPrice: 849, rating: 4.8, tag: "Rich care", image: "/images/product-22.jpg", stock: 27 },
  { id: "p23", name: "Petite Hands Hand Cream", category: "Bodycare", type: "Hands", description: "A petite cream for soft hands on the go.", price: 299, originalPrice: 349, rating: 4.4, tag: "On the go", image: "/images/product-23.jpg", stock: 80 },
  { id: "p24", name: "Afterglow Body Oil", category: "Bodycare", type: "Oils", description: "Luminous body oil for a quiet afterglow finish.", price: 749, originalPrice: 899, rating: 4.7, tag: "Luminous", image: "/images/product-24.jpg", stock: 25, sizes: ["30 ml", "100 ml"] },
  { id: "p25", name: "Rose Lip Oil", category: "Makeup", type: "Lipsticks", description: "A cushiony rose lip oil with a sheer, comfortable stain.", price: 549, originalPrice: 699, rating: 4.6, tag: "New", image: "/images/product-13.jpg", stock: 36, shades: ["Rose", "Nude", "Berry"] },
  { id: "p26", name: "Soft Focus Eye Balm", category: "Makeup", type: "Eyes", description: "A cool eye balm that smooths the look of tired skin before makeup.", price: 649, originalPrice: 799, rating: 4.5, tag: "Everyday", image: "/images/product-14.jpg", stock: 30 },
  { id: "p27", name: "City Veil Fluid SPF 50", category: "Skincare", type: "SPF", description: "A fluid SPF 50 veil for commutes, with a finish that works under makeup.", price: 699, originalPrice: 849, rating: 4.5, tag: "Daily essential", image: "/images/product-15.jpg", stock: 48, sizes: ["50 ml"] },
  { id: "p28", name: "Nimbu Honey Gel Cleanser", category: "Skincare", type: "Cleansers", description: "A light gel cleanser with honey and citrus that rinses clean without tightness.", price: 399, originalPrice: 499, rating: 4.4, tag: "Fresh", image: "/images/product-16.jpg", stock: 57, sizes: ["100 ml", "150 ml"] },
  { id: "p29", name: "Jasmine Night Hair Oil", category: "Haircare", type: "Oils", description: "A light jasmine oil for overnight softness on mid-lengths and ends.", price: 649, originalPrice: 799, rating: 4.6, tag: "Night ritual", image: "/images/hair-oil-editorial.jpg", stock: 34, sizes: ["50 ml", "100 ml"] },
  { id: "p30", name: "Frizz Veil Hair Serum", category: "Haircare", type: "Serum", description: "A featherweight serum that smooths frizz and leaves a quiet shine.", price: 699, originalPrice: 849, rating: 4.6, tag: "Shine on", image: "/images/hair-serum-editorial.jpg", stock: 32, sizes: ["30 ml"] },
  { id: "p31", name: "Kokum Rich Body Butter", category: "Bodycare", type: "Butters", description: "A kokum butter for very dry elbows, knees and shins.", price: 799, originalPrice: 999, rating: 4.7, tag: "Rich care", image: "/images/product-25.jpg", stock: 24, sizes: ["150 ml"] },
  { id: "p32", name: "Golden Hour Body Oil", category: "Bodycare", type: "Oils", description: "A dry-touch body oil with a soft golden sheen.", price: 899, originalPrice: 1099, rating: 4.6, tag: "Luminous", image: "/images/product-26.jpg", stock: 22, sizes: ["50 ml", "100 ml"] },
  { id: "p33", name: "Saffron Shine Lipstick", category: "Makeup", type: "Lipsticks", description: "A warm saffron lipstick with a refined satin finish.", price: 649, originalPrice: 799, rating: 4.5, tag: "Loved", image: "/images/product-27.jpg", stock: 40, shades: ["Saffron", "Marigold", "Soft Coral"] },
  { id: "p34", name: "Dusk Peach Cheek Tint", category: "Makeup", type: "Blush", description: "A sheer peach cheek tint that warms the face without looking placed-on.", price: 479, originalPrice: 599, rating: 4.4, tag: "Everyday", image: "/images/product-28.jpg", stock: 44, shades: ["Dusk Peach", "Rose Clay", "Amber"] },
  { id: "p35", name: "Linen Light Skin Tint", category: "Makeup", type: "Skin Tint", description: "A linen-light tint that evens tone across warm and neutral undertones.", price: 899, originalPrice: 1099, rating: 4.6, tag: "Shade edit", image: "/images/product-29.jpg", stock: 33, shades: ["Linen", "Sand", "Golden", "Deep Honey"] },
  { id: "p36", name: "Glass Petal Lip Gloss", category: "Makeup", type: "Lip Gloss", description: "A glassy petal gloss with cushion and shine, never sticky.", price: 429, originalPrice: 549, rating: 4.3, tag: "New", image: "/images/product-30.jpg", stock: 51, shades: ["Clear Petal", "Rose Glass", "Berry"] },
  { id: "p37", name: "Rice Milk Glow Serum", category: "Skincare", type: "Serums", description: "A rice-milk serum that brightens the look of dullness while staying gentle.", price: 849, originalPrice: 999, rating: 4.6, tag: "Glow", image: "/images/product-31.jpg", stock: 38, sizes: ["30 ml"] },
  { id: "p38", name: "Monsoon Barrier Cream", category: "Skincare", type: "Moisturizers", description: "A humidity-friendly cream that keeps the barrier comfortable.", price: 749, originalPrice: 899, rating: 4.5, tag: "Daily", image: "/images/product-32.jpg", stock: 41, sizes: ["50 ml"] },
  { id: "p39", name: "Sandal Sleep Mask", category: "Skincare", type: "Masks", description: "An overnight sandalwood mask that leaves skin soft by morning.", price: 899, originalPrice: 1099, rating: 4.6, tag: "Night ritual", image: "/images/product-33.jpg", stock: 26, sizes: ["50 ml"] },
  { id: "p40", name: "Lotus Water Soft Toner", category: "Skincare", type: "Toners", description: "A lotus water toner that refreshes and preps skin for serum.", price: 449, originalPrice: 549, rating: 4.3, tag: "Fresh pick", image: "/images/product-34.jpg", stock: 53, sizes: ["100 ml"] },
  { id: "p41", name: "Coconut Cloud Shampoo", category: "Haircare", type: "Shampoo", description: "A gentle coconut shampoo that cleanses without stripping shine.", price: 449, originalPrice: 549, rating: 4.4, tag: "Gentle cleanse", image: "/images/product-35.jpg", stock: 46, sizes: ["200 ml"] },
  { id: "p42", name: "Monsoon Moisture Conditioner", category: "Haircare", type: "Conditioner", description: "A moisture conditioner that detangles humid-weather hair.", price: 449, originalPrice: 549, rating: 4.5, tag: "Soft touch", image: "/images/product-36.jpg", stock: 44, sizes: ["200 ml"] },
  { id: "p43", name: "Keratin Soft Hair Mask", category: "Haircare", type: "Masks", description: "A weekly mask that restores softness after heat and sun.", price: 799, originalPrice: 999, rating: 4.6, tag: "Weekly ritual", image: "/images/product-37.jpg", stock: 29, sizes: ["150 ml"] },
  { id: "p44", name: "Neem Calm Scalp Serum", category: "Haircare", type: "Scalp", description: "A leave-on scalp serum that soothes between wash days.", price: 749, originalPrice: 899, rating: 4.4, tag: "New", image: "/images/product-38.jpg", stock: 27, sizes: ["30 ml"] },
  { id: "p45", name: "Saffron Milk Body Lotion", category: "Bodycare", type: "Lotions", description: "A saffron-milk lotion that sinks in and leaves skin comfortably soft.", price: 549, originalPrice: 699, rating: 4.5, tag: "Loved", image: "/images/product-39.jpg", stock: 39, sizes: ["200 ml"] },
  { id: "p46", name: "Vetiver Rain Body Wash", category: "Bodycare", type: "Wash", description: "A clean vetiver wash for a cool, quiet shower.", price: 379, originalPrice: 479, rating: 4.3, tag: "Daily delight", image: "/images/product-40.jpg", stock: 60, sizes: ["250 ml"] },
  { id: "p47", name: "Rice Polish Body Scrub", category: "Bodycare", type: "Scrubs", description: "A fine rice polish that smooths skin without a harsh scratch.", price: 599, originalPrice: 749, rating: 4.4, tag: "Smooth skin", image: "/images/product-41.jpg", stock: 31, sizes: ["180 g"] },
  { id: "p48", name: "Travel Silk Hand Cream", category: "Bodycare", type: "Hands", description: "A fast-absorbing hand cream sized for a bag or desk.", price: 299, originalPrice: 379, rating: 4.2, tag: "On the go", image: "/images/product-42.jpg", stock: 74, sizes: ["30 ml"] },
];

export const products = initialProducts;

export type PaymentMethod = "UPI" | "Cash on Delivery";

export type MockOrder = {
  id: string;
  customer: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  paymentMethod?: PaymentMethod;
  total: number;
  status: "Pending" | "Packed" | "Shipped" | "Delivered" | "Cancelled";
  items: { productId: string; name: string; quantity: number; price: number }[];
  createdAt: string;
  customerId?: string;
  subtotal?: number;
  promoCode?: string;
  promoDiscount?: number;
  pointsUsed?: number;
  pointsEarned?: number;
  paymentId?: string;
};

export const initialOrders: MockOrder[] = [
  {
    id: "ORD-2401",
    customer: "Ananya Mehta",
    email: "ananya@email.com",
    total: 1847,
    status: "Delivered",
    items: [
      { productId: "p07", name: "Dewdrop Barrier Serum", quantity: 1, price: 699 },
      { productId: "p01", name: "Rosewood Satin Lip Colour", quantity: 1, price: 549 },
      { productId: "p19", name: "Rosewater Body Soufflé", quantity: 1, price: 599 },
    ],
    createdAt: "2026-03-02",
  },
  {
    id: "ORD-2402",
    customer: "Riya Kapoor",
    email: "riya@email.com",
    total: 1148,
    status: "Shipped",
    items: [
      { productId: "p03", name: "Bare Glow Skin Tint", quantity: 1, price: 799 },
      { productId: "p02", name: "Petal Flush Cream Blush", quantity: 1, price: 499 },
    ],
    createdAt: "2026-03-05",
  },
  {
    id: "ORD-2403",
    customer: "Ishita Rao",
    email: "ishita@email.com",
    total: 1547,
    status: "Packed",
    items: [
      { productId: "p13", name: "Nourish & Nestle Hair Oil", quantity: 1, price: 549 },
      { productId: "p16", name: "Gloss Hour Hair Serum", quantity: 1, price: 599 },
      { productId: "p20", name: "Cloud Nine Body Wash", quantity: 1, price: 399 },
    ],
    createdAt: "2026-03-07",
  },
  {
    id: "ORD-2404",
    customer: "Meher Shah",
    email: "meher@email.com",
    total: 998,
    status: "Pending",
    items: [
      { productId: "p09", name: "Sun Veil SPF 50", quantity: 1, price: 649 },
      { productId: "p05", name: "Soft Focus Kajal", quantity: 1, price: 349 },
    ],
    createdAt: "2026-03-08",
  },
];

export const formatPrice = (value: number) => `₹${value.toLocaleString("en-IN")}`;
