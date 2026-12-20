import { IMG } from "@/data/products";

export type JournalArticle = {
  id: string;
  meta: string;
  title: string;
  image: string;
  imageAlt: string;
  linkLabel: string;
  featured?: boolean;
  body: string[];
};

export const journalArticles: JournalArticle[] = [
  {
    id: "everyday-edit",
    meta: "THE EVERYDAY EDIT · 4 MIN READ",
    title: "The beauty of showing up as yourself",
    image: IMG.campaign,
    imageAlt: "A warm, natural beauty look",
    linkLabel: "A note to you",
    featured: true,
    body: [
      "There is a quiet kind of beauty that doesn’t ask you to become someone else. It asks you to arrive — soft, unfinished, already enough.",
      "At VELMORA, we design for that moment: the ordinary morning, the half-done makeup, the skincare you reach for because it feels like kindness, not homework.",
      "Showing up as yourself might mean a single wash of colour, a dewy serum, or simply clean skin and a little rosewater. The point is not perfection. The point is recognition — looking in the mirror and thinking, ah, there you are.",
      "Try this tiny practice: choose one product you genuinely love and use only that for three days. Notice how your face softens when beauty stops performing and starts belonging.",
      "That is the everyday edit. Not more. Just truer.",
    ],
  },
  {
    id: "skin-notes",
    meta: "SKIN NOTES · 3 MIN READ",
    title: "Your skin, your pace: a softer routine",
    image: IMG.skincare,
    imageAlt: "A simple skincare ritual",
    linkLabel: "Take a peek",
    body: [
      "Skin does not need a twelve-step lecture. It needs consistency, gentleness, and the permission to change with the weather, your cycle, and your week.",
      "A softer routine can look like this: cleanse without stripping, hydrate with intention, protect in the morning, and repair at night. Everything else is optional poetry.",
      "If your barrier feels tight, pause actives for a few days. Reach for a milky cleanser, a cushiony cream, and an invisible SPF. Let skin catch its breath.",
      "And if you’re glowing already? Keep the ritual short. Beauty should fit inside your life — not the other way around.",
      "Your pace is the correct pace. VELMORA is here for the days you do more, and the days you do almost nothing at all.",
    ],
  },
  {
    id: "little-rituals",
    meta: "LITTLE RITUALS · 5 MIN READ",
    title: "Small rituals for wonderfully ordinary days",
    image: IMG.hairBody,
    imageAlt: "Body care essentials for a slow evening",
    linkLabel: "Read the note",
    body: [
      "Ordinary days are where most of life happens — and where beauty can feel most luxurious, if you let it be small.",
      "Warm water. A cloud-soft wash. Hair oil warmed between palms. Body soufflé after a long commute. None of it is dramatic. All of it is restorative.",
      "Build one evening ritual you can finish in five minutes: cleanse, oil, cream. Put your phone face-down. Notice the scent. That is already enough.",
      "On louder days, shrink the ritual further. One product. One breath. One reminder that softness is still available.",
      "VELMORA exists for these wonderfully ordinary days — the ones that never make the highlight reel, but make you feel quietly held.",
    ],
  },
];
