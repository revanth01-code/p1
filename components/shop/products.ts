export const products = [
  {
    slug: "dewdrop-serum",
    name: "Dewdrop Serum",
    category: "Face",
    type: "Facial serum",
    tone: "#ec94a1",
    surface: "#f6d6d5",
    rating: "4.9",
    description:
      "A sheer, water-light facial serum with a soft, dewy finish. Designed for the first layer of your morning routine.",
    note: "Rose water · White tea",
    sizes: [30, 50],
    prices: [1290, 1790],
    review: "The small dropper bottle fits neatly in my travel pouch.",
  },
  {
    slug: "silk-oil",
    name: "Silk Oil",
    category: "Hair",
    type: "Hair oil",
    tone: "#e6a251",
    surface: "#f5e0be",
    rating: "4.8",
    description:
      "A golden finishing oil for the ends of your hair, with a satin texture and a warm cedar scent.",
    note: "Cedar · Amber",
    sizes: [30, 50],
    prices: [990, 1490],
    review: "I like the fine dropper for portioning out the oil.",
  },
  {
    slug: "dusk-milk",
    name: "Dusk Milk",
    category: "Body",
    type: "Body milk",
    tone: "#b19bc9",
    surface: "#e6dcef",
    rating: "4.7",
    description:
      "A fluid body milk for a quiet evening ritual. A light texture pairs with the scent of iris and vanilla.",
    note: "Iris · Vanilla",
    sizes: [50, 100],
    prices: [1190, 1890],
    review:
      "The iris scent is subtle and the lilac glass looks lovely on my shelf.",
  },
];
export type Product = (typeof products)[number];
export const money = (value: number) => "₹" + value.toLocaleString("en-IN");
export const photo = (p: Product, v = 0, i = 0) =>
  "/shop/" +
  (p.slug.startsWith("local-") ? "dewdrop-serum" : p.slug) +
  "-" +
  v +
  "-" +
  i +
  ".webp";
