"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { Category } from "@/lib/catalog";
import { PriceRequestDialog } from "./products/PriceRequestButton";

const categoryTiles = [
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
];

export function HomeCategoryBrowser({ categories }: { categories: Category[] }) {
  const [requestCategory, setRequestCategory] = useState<Category | null>(null);
  const [requestCategoryName, setRequestCategoryName] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const closeDialog = useCallback(() => {
    setRequestCategory(null);
    setRequestCategoryName(null);
    triggerRef.current?.focus();
  }, []);

  function openRequest(label: string, slug: string | undefined) {
    triggerRef.current =
      document.activeElement instanceof HTMLButtonElement
        ? document.activeElement
        : null;
    const category = categories.find((item) => item.slug === slug);
    setRequestCategory(category ?? null);
    setRequestCategoryName(category?.name ?? label);
  }

  return (
    <>
      {requestCategoryName && (
        <PriceRequestDialog
          {...(requestCategory
            ? { categoryId: requestCategory.id }
            : { categoryName: requestCategoryName })}
          onClose={closeDialog}
          productName={requestCategoryName}
        />
      )}
      <div className="category-grid-desktop">
        <Image
          className="category-grid-image"
          src="/home-appliance-category-grid.webp"
          alt="Explore our home appliance categories"
          width={2172}
          height={724}
          sizes="(max-width: 900px) 90vw, 83vw"
        />
        <div className="category-grid-hotspots">
          {categoryTiles.map((category) => (
            <button
              aria-label={`Ask for a better price on ${category.label}`}
              className="category-grid-hotspot"
              key={category.label}
              onClick={() => openRequest(category.label, category.slug)}
              type="button"
            />
          ))}
        </div>
      </div>

      <div className="mobile-category-links">
        <div className="mobile-category-heading">
          <p className="eyebrow">Explore appliances</p>
          <h2>Shop by category</h2>
        </div>
        <div className="mobile-category-grid">
          {categoryTiles.map((category) => (
            <button
              aria-label={`Ask for a better price on ${category.label}`}
              className="mobile-category-card"
              key={category.label}
              onClick={() => openRequest(category.label, category.slug)}
              style={{
                backgroundPosition: `${(category.column / 7) * 100}% ${category.row * 100}%`,
              }}
              type="button"
            />
          ))}
        </div>
      </div>
    </>
  );
}
