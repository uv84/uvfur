"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { Category } from "@/lib/catalog";
import { HOME_CATEGORY_TILES } from "@/lib/home-categories";
import { PriceRequestDialog } from "./products/PriceRequestButton";

const mobileCategoryPositions: Partial<
  Record<(typeof HOME_CATEGORY_TILES)[number]["label"], string>
> = {
  "Air purifiers": "calc(1% - 2cqw) 0%",
  "Laundry care": "calc(99% - 0cqw) 0%",
  "Vacuum cleaners": "calc(0% - 4cqw) calc(100% + 6cqw)",
  "Washing machines": "calc(14.285714% - 4cqw) calc(100% + 6cqw)",
  Hobs: "calc(28.571429% - 3cqw) calc(100% + 3cqw)",
  "Air conditioners": "calc(42.857143% - 5cqw) calc(100% + 3cqw)",
  "Coffee machines": "calc(55.142857% - 10cqw) calc(100% + 3cqw)",
  Dryers: "calc(71.428571% - 2cqw) calc(100% + 3cqw)",
  "Kitchen care": "calc(100% + 2cqw) calc(100% + 3cqw)",
};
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
      <div className="category-section-heading">
        <p className="eyebrow">Explore appliances</p>
        <h2>Shop by category</h2>
      </div>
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
          {HOME_CATEGORY_TILES.map((category) => (
            <button
              aria-label={`Ask for a better price on ${category.label}`}
              className="category-grid-hotspot"
              key={category.label}
              onClick={() =>
                openRequest(
                  category.label,
                  "slug" in category ? category.slug : undefined,
                )
              }
              type="button"
            />
          ))}
        </div>
      </div>

      <div className="mobile-category-links">
        <div className="mobile-category-grid">
          {HOME_CATEGORY_TILES.map((category) => (
            <button
              aria-label={`Ask for a better price on ${category.label}`}
              className="mobile-category-card"
              key={category.label}
              onClick={() =>
                openRequest(
                  category.label,
                  "slug" in category ? category.slug : undefined,
                )
              }
              style={{
                backgroundPosition:
                  mobileCategoryPositions[category.label] ??
                  `${(category.column / 7) * 100}% ${category.row * 100}%`,
              }}
              type="button"
            />
          ))}
        </div>
      </div>
    </>
  );
}
