import type { BeautyCategory, Product } from "@/data/products";

export type ProductStory = {
  benefits: string[];
  ingredients: string[];
  howToUse: string;
};

const stories: Record<string, ProductStory> = {
  p01: {
    benefits: ["A satin rosewood flush that looks lived-in", "Comfortable colour through a full day", "Soft shine without a sticky feel"],
    ingredients: ["Jojoba esters", "Vitamin E", "Rosehip wax"],
    howToUse: "Swipe once across the lips, then press together. Add a second pass only where you want a deeper rosewood.",
  },
  p02: {
    benefits: ["A candlelit flush that melts into skin", "Buildable from hint to petal", "Creamy wear that doesn’t sit in lines"],
    ingredients: ["Meadowfoam oil", "Mica", "Vitamin E"],
    howToUse: "Warm a rice-grain amount on the cheeks and blend upward with fingertips until the colour looks like it belongs.",
  },
  p03: {
    benefits: ["Evens tone while keeping skin luminous", "Weightless enough for humid days", "A second-skin tint, not a mask"],
    ingredients: ["Niacinamide", "Light-diffusing pigments", "Squalane"],
    howToUse: "Dot on the centre of the face and blend outward. One layer is usually the whole look.",
  },
  p04: {
    benefits: ["Cushiony shine with a velvet settle", "Comfortable on bare lips", "A gloss that doesn’t feel heavy"],
    ingredients: ["Castor oil", "Peptide complex", "Soft-shine esters"],
    howToUse: "Apply to the centre of the lips and tap outward. Wear alone or over lip colour.",
  },
  p05: {
    benefits: ["A soft, smudgeable lash line", "Rich pigment without harsh edges", "Easy to press into a smoked finish"],
    ingredients: ["Plant waxes", "Iron oxides", "Vitamin E"],
    howToUse: "Line close to the lashes. Smudge with a fingertip while the colour is still warm.",
  },
  p06: {
    benefits: ["Sets makeup without flattening glow", "A whisper of rose blur", "Keeps shine soft, not matte-flat"],
    ingredients: ["Silica", "Rose clay", "Rice powder"],
    howToUse: "Press a light veil through the T-zone with a puff. Leave the high points of the face untouched.",
  },
  p07: {
    benefits: ["Cushions a tired barrier", "Lasting dew without grease", "Calms the look of tightness"],
    ingredients: ["Hyaluronic acid", "Centella", "Rose floral water"],
    howToUse: "Press two drops into damp skin morning and night, before cream.",
  },
  p08: {
    benefits: ["Cloud-light moisture for every day", "Softens without a heavy film", "Sits kindly under tint and SPF"],
    ingredients: ["Ceramide complex", "Glycerin", "Oat extract"],
    howToUse: "Warm a pearl of cream between the hands and press over serum. Morning and night.",
  },
  p09: {
    benefits: ["SPF 50 that disappears on skin", "No white cast on deeper tones", "Comfortable under makeup"],
    ingredients: ["Modern UV filters", "Niacinamide", "Green tea"],
    howToUse: "Apply two finger-lengths as the last step of your morning routine. Reapply if you are outdoors.",
  },
  p10: {
    benefits: ["Dissolves the day without stripping", "Leaves skin cushioned, not squeaky", "A milky cleanse for sensitive mornings"],
    ingredients: ["Amino surfactants", "Milk lipids", "Chamomile"],
    howToUse: "Massage onto dry or damp skin, then rinse with lukewarm water.",
  },
  p11: {
    benefits: ["A rose-water reset between cleanse and serum", "Rebalances without alcohol sting", "A fresh, quiet scent"],
    ingredients: ["Rose hydrosol", "Panthenol", "Allantoin"],
    howToUse: "Sweep over the face with clean hands after cleansing. Follow with serum while skin is still damp.",
  },
  p12: {
    benefits: ["Overnight softness you notice by morning", "A rinse-free petal mask", "Comfort for skin that feels tight"],
    ingredients: ["Tremella", "Squalane", "Evening primrose"],
    howToUse: "Smooth a thin layer as the last step at night. Leave it on. Tissue away any excess if skin feels very rich.",
  },
  p13: {
    benefits: ["Nourishes mid-lengths without a greasy cast", "Makes hair feel nestled and soft", "A little goes a long way"],
    ingredients: ["Amla", "Argan oil", "Rosemary leaf"],
    howToUse: "Warm 2–3 drops in the palms and smooth through damp or dry lengths, staying off the roots.",
  },
  p14: {
    benefits: ["A gentle reset that doesn’t squeak", "Soft lather for frequent washing", "Leaves hair ready for conditioner"],
    ingredients: ["Mild glucosides", "Rice water", "Pro-vitamin B5"],
    howToUse: "Emulsify in wet hands, massage the scalp, and rinse. Follow with conditioner.",
  },
  p15: {
    benefits: ["Encourages an easy, soft wave", "Detangles without weight", "Slip that rinses clean"],
    ingredients: ["Behentrimonium", "Broccoli seed oil", "Panthenol"],
    howToUse: "Work through mid-lengths and ends after shampoo. Leave for a minute, then rinse.",
  },
  p16: {
    benefits: ["Glass-like shine without stiffness", "Smooths flyaways for a polished hour", "Light enough for fine hair"],
    ingredients: ["Cyclopentasiloxane", "Argan oil", "Vitamin E"],
    howToUse: "One pump on dry, styled hair. Focus on the ends and the surface of the hair.",
  },
  p17: {
    benefits: ["A Sunday repair for tired lengths", "Restores softness after heat and sun", "Rinses out without residue"],
    ingredients: ["Shea", "Keratin amino acids", "Honey extract"],
    howToUse: "Apply to damp hair from ears downward. Leave for ten minutes, then rinse well.",
  },
  p18: {
    benefits: ["Soothes a scalp between washes", "A light tonic, not an oil", "Leaves roots feeling calm"],
    ingredients: ["Tea tree", "Niacinamide", "Aloe"],
    howToUse: "Part dry hair and massage a few drops into the scalp. Do not rinse.",
  },
  p19: {
    benefits: ["Whipped rosewater that melts on contact", "Soft skin without a waxy film", "A scent that stays close"],
    ingredients: ["Rosewater", "Shea butter", "Squalane"],
    howToUse: "Massage into slightly damp skin after bathing, especially arms and legs.",
  },
  p20: {
    benefits: ["A cloud-soft wash for everyday", "Cleanses without tightness", "A quiet, clean rinse"],
    ingredients: ["Coconut-derived surfactants", "Glycerin", "White tea"],
    howToUse: "Lather over wet skin, then rinse. Follow with soufflé or oil while skin is damp.",
  },
  p21: {
    benefits: ["Polishes skin to a petal smoothness", "Sugar that dissolves, not scratches", "A once-or-twice weekly ritual"],
    ingredients: ["Fine sugar", "Sweet almond oil", "Rose petals"],
    howToUse: "On damp skin in the shower, massage in light circles, then rinse. Follow with body cream.",
  },
  p22: {
    benefits: ["Rich care for very dry skin", "Blooms into softness, not grease", "Best on elbows, knees and shins"],
    ingredients: ["Cocoa butter", "Murumuru", "Vitamin E"],
    howToUse: "Warm a small amount and press into dry areas at night.",
  },
  p23: {
    benefits: ["A petite cream that fits a bag", "Softens hands after washing", "Absorbs before you touch anything"],
    ingredients: ["Shea", "Glycerin", "Almond oil"],
    howToUse: "Smooth over the hands and cuticles whenever they feel tight.",
  },
  p24: {
    benefits: ["A quiet luminous finish", "Oil that sinks in rather than sits", "Beautiful on collarbones and legs"],
    ingredients: ["Squalane", "Rosehip", "Golden jojoba"],
    howToUse: "A few drops on damp skin after bathing. Press, don’t rub, until the sheen softens.",
  },
};

const byCategory: Record<BeautyCategory, ProductStory> = {
  Makeup: stories.p01,
  Skincare: stories.p07,
  Haircare: stories.p13,
  Bodycare: stories.p19,
};

export function getProductStory(product: Product): ProductStory {
  return stories[product.id] ?? byCategory[product.category];
}
