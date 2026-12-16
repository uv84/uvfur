export const HOME_CATEGORY_TILES = [
  { label: "Air purifiers", column: 0, row: 0 },
  { label: "Refrigerators", column: 1, row: 0, slug: "refrigerators" },
  { label: "Cooker hoods", column: 2, row: 0, slug: "chimneys" },
  { label: "Ovens", column: 3, row: 0, slug: "built-in-ovens" },
  { label: "Dishwashers", column: 4, row: 0, slug: "dishwashers" },
  { label: "Microwaves", column: 5, row: 0, slug: "microwaves" },
  { label: "Air care", column: 6, row: 0 },
  { label: "Laundry care", column: 7, row: 0, slug: "laundry-care" },
  { label: "Vacuum cleaners", column: 0, row: 1, slug: "vacuum-cleaners" },
  { label: "Washing machines", column: 1, row: 1, slug: "washing-machines" },
  { label: "Hobs", column: 2, row: 1, slug: "induction-hobs" },
  { label: "Air conditioners", column: 3, row: 1 },
  { label: "Coffee machines", column: 4, row: 1, slug: "coffee-machines" },
  { label: "Dryers", column: 5, row: 1, slug: "dryers" },
  { label: "Floor care", column: 6, row: 1, slug: "vacuum-cleaners" },
  { label: "Kitchen care", column: 7, row: 1, slug: "cleaning-care" },
] as const;

export type HomeCategoryLabel = (typeof HOME_CATEGORY_TILES)[number]["label"];
