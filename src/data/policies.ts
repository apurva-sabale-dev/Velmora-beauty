export type PolicyKey = "shipping" | "privacy" | "terms";

export type PolicyDoc = {
  key: PolicyKey;
  label: string;
  title: string;
  eyebrow: string;
  sections: { heading: string; body: string }[];
};

export const policyDocs: PolicyDoc[] = [
  {
    key: "shipping",
    label: "Shipping & Returns",
    title: "Shipping & Returns",
    eyebrow: "Care, delivered",
    sections: [
      {
        heading: "Complimentary delivery",
        body: "Orders over ₹499 ship free across India. Standard delivery typically arrives within 3–6 business days, depending on your city.",
      },
      {
        heading: "Express options",
        body: "Metro cities may enjoy faster dispatch when stock allows. You’ll receive a gentle tracking note once your parcel leaves our studio.",
      },
      {
        heading: "Easy returns",
        body: "Changed your mind? Unopened products may be returned within 7 days of delivery. Write to care@velmora.in and we’ll arrange a soft, simple pickup.",
      },
      {
        heading: "Damaged or incorrect items",
        body: "If something arrives imperfect, send us a photo within 48 hours and we’ll replace it or refund — no fuss, no raised voices.",
      },
    ],
  },
  {
    key: "privacy",
    label: "Privacy",
    title: "Privacy Policy",
    eyebrow: "Held with care",
    sections: [
      {
        heading: "What we collect",
        body: "Only what helps your order — name, phone, delivery address, and optional email for updates. We never sell your details.",
      },
      {
        heading: "How we use it",
        body: "To fulfil orders, answer concierge notes, and occasionally share journal stories you’ve asked for. You can unsubscribe anytime.",
      },
      {
        heading: "Demo storefront note",
        body: "This showcase keeps cart, wishlist, and demo orders in your browser’s local storage so the Admin panel can mirror your session.",
      },
      {
        heading: "Your choices",
        body: "Request a data clear or preference update at care@velmora.in. We’ll respond with the same quiet care we put into every formula.",
      },
    ],
  },
  {
    key: "terms",
    label: "Terms",
    title: "Terms of Use",
    eyebrow: "A gentle agreement",
    sections: [
      {
        heading: "Using VELMORA.",
        body: "This storefront is a luxury beauty demo for browsing, bagging, and placing sample orders that appear in the Admin panel.",
      },
      {
        heading: "Pricing & availability",
        body: "Prices are shown in Indian Rupees (₹). Product availability may change as the catalog is refreshed from Admin.",
      },
      {
        heading: "Payments",
        body: "Demo checkout supports UPI or Cash on Delivery for presentation only — no real charges are processed on this site.",
      },
      {
        heading: "Intellectual property",
        body: "VELMORA wordmark, product stories, and visuals are for this brand experience. Please don’t reuse them commercially without permission.",
      },
    ],
  },
];

export function getPolicy(key: PolicyKey) {
  return policyDocs.find((doc) => doc.key === key) ?? policyDocs[0];
}
