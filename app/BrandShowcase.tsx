"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { APPLIANCE_BRANDS as applianceBrands } from "@/lib/brands";

const brandsPerRow = 3;
const brandsPerSlide = brandsPerRow * 2;
const slideCount = Math.ceil(applianceBrands.length / brandsPerRow);

export function BrandShowcase() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((currentSlide) => (currentSlide + 1) % slideCount);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const startIndex = activeSlide * brandsPerRow;
  const visibleBrands = Array.from({ length: brandsPerSlide }, (_, index) =>
    applianceBrands[(startIndex + index) % applianceBrands.length],
  );

  function showSlide(slideIndex: number) {
    setActiveSlide((slideIndex + slideCount) % slideCount);
  }

  return (
    <section className="brand-showcase" aria-label="Brands we carry">
      <div className="brand-showcase-heading">
        <p className="brand-showcase-eyebrow">World-class appliance names</p>
        <h2>Our Trusted Brand Partners</h2>
        <span aria-hidden="true" className="brand-showcase-divider">
          ✦
        </span>
      </div>
      <div className="brand-showcase-inner brand-showcase-desktop">
        {[
          applianceBrands.slice(0, 7),
          applianceBrands.slice(7),
        ].map((brands, rowIndex) => (
          <div className="brand-logo-marquee" key={rowIndex}>
            <div className={`brand-logo-track brand-logo-track-${rowIndex + 1}`}>
              {[0, 1].map((copyIndex) => (
                <ul
                  aria-hidden={copyIndex === 1}
                  className={`brand-logo-set brand-logo-set-${rowIndex + 1}`}
                  key={copyIndex}
                >
                  {brands.map((brand) => (
                    <li key={`${copyIndex}-${brand.name}`}>
                      <Image
                        alt={copyIndex === 0 ? `${brand.name} logo` : ""}
                        className="brand-logo-image"
                        height={48}
                        src={brand.logo}
                        unoptimized
                        width={120}
                      />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        className="brand-showcase-mobile"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
            return;
          }
          setIsPaused(false);
        }}
      >
        <ul className="brand-mobile-grid" key={activeSlide}>
          {visibleBrands.map((brand, index) => (
            <li key={`${activeSlide}-${index}-${brand.name}`}>
              <Image
                alt={`${brand.name} logo`}
                className="brand-logo-image"
                height={48}
                src={brand.logo}
                unoptimized
                width={120}
              />
            </li>
          ))}
        </ul>
        <nav className="brand-slide-controls" aria-label="Brand carousel controls">
          <button
            aria-label="Previous brand slide"
            className="brand-slide-arrow"
            onClick={() => showSlide(activeSlide - 1)}
            type="button"
          >
            <span aria-hidden="true">←</span>
          </button>
          <div className="brand-slide-dots">
            {Array.from({ length: slideCount }, (_, index) => (
              <button
                aria-current={index === activeSlide ? "true" : undefined}
                aria-label={`Show brand slide ${index + 1}`}
                className={index === activeSlide ? "is-active" : undefined}
                key={index}
                onClick={() => showSlide(index)}
                type="button"
              />
            ))}
          </div>
          <button
            aria-label="Next brand slide"
            className="brand-slide-arrow"
            onClick={() => showSlide(activeSlide + 1)}
            type="button"
          >
            <span aria-hidden="true">→</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
