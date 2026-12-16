import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getSiteBanner } from "@/lib/catalog";
import { ProductPricing } from "../ProductPricing";
import { SiteFooter } from "../../SiteFooter";
import { ProductsHeader } from "../ProductsHeader";
import "../products.css";

const getCachedProductBySlug = cache(getProductBySlug);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCachedProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found | Beingstones",
      robots: { index: false, follow: true },
    };
  }

  return {
    title: `${product.name} | Home Appliances | Beingstones`,
    description: product.description,
    alternates: {
      canonical: `/products/${encodeURIComponent(product.slug)}`,
    },
  };
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="products-page">
          <p className="catalog-loading">Loading product details...</p>
        </main>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, banner] = await Promise.all([
    getCachedProductBySlug(slug),
    getSiteBanner(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <main className="products-page product-detail-page">
      <div className="announcement">
        <span>Better appliances. Better prices.</span>
        <Link href="/contact-us">Talk with our team <span aria-hidden="true">↗</span></Link>
      </div>
      <ProductsHeader />

      <nav aria-label="Breadcrumb" className="products-breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">Products</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <section className="product-detail">
        <div
          aria-label={product.name}
          className="product-detail-image"
          role="img"
          style={{ backgroundImage: `url("${product.image_url}")` }}
        />
        <div className="product-detail-copy">
          <p className="product-detail-category">{product.category_name}</p>
          <h1>{product.name}</h1>
          <p className="product-detail-description">{product.description}</p>

          <ProductPricing
            festivalName={banner?.festival_name ?? ""}
            festiveOfferEnabled={banner?.is_festive_offer ?? false}
            product={product}
          />

          <Link className="product-detail-back" href="/products">
            <span aria-hidden="true">←</span> Back to all products
          </Link>
        </div>
      </section>

      <SiteFooter
        centerText="Better appliances. Personal service."
        rightText="Independent retailer; not affiliated with Bosch."
      />
    </main>
  );
}
