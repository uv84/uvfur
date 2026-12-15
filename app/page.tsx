import { Suspense } from "react";
import Link from "next/link";
import {
  getCatalogData,
  getDesignGalleryImages,
  getKitchenGalleryImages,
  getTestimonials,
} from "@/lib/catalog";
import { BrandLogo } from "./BrandLogo";
import { HeroCarousel } from "./HeroCarousel";
import { HomeCategoryBrowser } from "./HomeCategoryBrowser";
import { SiteFooter } from "./SiteFooter";

const applianceBrands = [
  "LG",
  "Samsung",
  "IFB",
  "Miele",
  "SMEG",
  "Elica",
  "Whirlpool",
  "Siemens",
  "Bosch",
  "KAFF",
  "Faber",
  "Gaggenau",
  "NEFF",
];

export default function Home() {
  return (
    <main>
      <div className="announcement">
        <span>Better appliances. Better prices.</span>
        <a href="#products">Discover our collection <span aria-hidden="true">↗</span></a>
      </div>

      <header className="site-header">
        <Link className="brand" href="/" aria-label="Beingstones home">
          <BrandLogo priority />
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/products">Products</Link>
          <a href="#categories">Categories</a>
          <a href="#inspiration">Our promise</a>
          <a href="/contact-us">Contact</a>
        </nav>

        <div className="header-actions">
          
          <a className="header-cta" href="/contact-us">Talk to us <span aria-hidden="true">↗</span></a>
          <details className="mobile-menu">
            <summary aria-label="Open navigation menu"><span></span><span></span></summary>
            <nav aria-label="Mobile navigation">
              <Link href="/products">Products</Link>
              <a href="#categories">Categories</a>
              <a href="#inspiration">Our promise</a>
              <a href="/contact-us">Contact</a>
            </nav>
          </details>
        </div>
      </header>

      <section className="hero">
        <HeroCarousel />
        <div className="hero-shade" aria-hidden="true"></div>
        <div className="hero-content">
          <p className="eyebrow hero-eyebrow"><span></span> Thoughtful technology for your home</p>
          <h1>Make everyday<br />feel a little <em>better.</em></h1>
          <p className="hero-copy">
            Discover Bosch home appliances chosen for their design, performance,
            and the little details that make life easier.
          </p>
          <div className="hero-actions">
            <a className="button button-red" href="#products">Explore appliances <span aria-hidden="true">↗</span></a>
            <a className="text-link light-link" href="#categories">Browse categories <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div className="hero-caption">
          <span>Feel at home with the right appliance.</span>
          <span>Thoughtful design <b>—</b> Personal service</span>
        </div>
        <div className="hero-index"><span>01</span><i></i><span>03</span></div>
      </section>

      <section className="brand-showcase" aria-labelledby="brand-showcase-title">
        <div className="brand-showcase-inner">
          <h2 id="brand-showcase-title">Brands we carry</h2>
          <ul className="brand-logo-grid">
            {applianceBrands.map((brand) => (
              <li key={brand}>{brand}</li>
            ))}
          </ul>
        </div>
      </section>

      <Suspense
        fallback={
          <>
            <section className="category-showcase" id="categories" aria-label="Home appliance categories">
              <HomeCategoryBrowser categories={[]} />
            </section>
            <section className="products-section" id="products"><p>Loading products...</p></section>
          </>
        }
      >
        <HomeCatalogSection />
      </Suspense>

      <section className="benefits-section" aria-labelledby="benefits-title">
        <div className="benefits-panel">
          <div className="benefits-heading">
            <div>
              <h2 id="benefits-title">Become a Beingstones member</h2>
              <p>Enjoy thoughtful offers, trusted service, and support for your home.</p>
            </div>
            <span className="benefits-kicker">Better care, all the way</span>
          </div>

          <div className="benefits-grid">
            <article className="benefit-card">
              <div className="benefit-card-heading">
                <span className="benefit-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8.5 15.5 7-7M9 9h.01M15 15h.01" />
                  </svg>
                </span>
                <span className="benefit-label">Flexible payments</span>
              </div>
              <h3>No Cost EMI*</h3>
              <p className="benefit-subtitle">On select products</p>
              <p>Commercial contracts available. Ask our team about eligible products and terms.</p>
            </article>

            <article className="benefit-card">
              <div className="benefit-card-heading">
                <span className="benefit-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="9" r="6" />
                    <path d="m8 14-1 7 5-2 5 2-1-7M9.5 9l1.6 1.6L14.5 7" />
                  </svg>
                </span>
                <span className="benefit-label">Care that lasts</span>
              </div>
              <h3>Discounted Beingstones Best Care (AMC)</h3>
              <p>Ask us about available annual maintenance plans for your appliance.</p>
            </article>

            <article className="benefit-card">
              <div className="benefit-card-heading">
                <span className="benefit-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" />
                    <circle cx="7.5" cy="19" r="1.5" />
                    <circle cx="17.5" cy="19" r="1.5" />
                    <path d="M5 10h7M5 13h5" />
                  </svg>
                </span>
                <span className="benefit-label">From our home to yours</span>
              </div>
              <h3>Free shipping</h3>
              <p className="benefit-subtitle">Lifetime repair support</p>
              <p>Enjoy delivery and ongoing repair support from the Beingstones team.</p>
            </article>
          </div>

          <p className="benefits-disclaimer">*On eligible products. Terms and conditions apply.</p>
        </div>
      </section>

      <Suspense fallback={<section className="kitchen-gallery-section"><p>Loading kitchen gallery...</p></section>}>
        <KitchenGallerySection />
      </Suspense>

      <Suspense fallback={<section className="kitchen-gallery-section"><p>Loading home design gallery...</p></section>}>
        <HomeDesignGallerySection />
      </Suspense>

      <Suspense fallback={<section className="testimonials-section"><p>Loading testimonials...</p></section>}>
        <HomeTestimonialsSection />
      </Suspense>
{/*
      <section className="story-section" id="inspiration">
        <div className="story-image" role="img" aria-label="Warm, modern kitchen with home appliances"></div>
        <div className="story-copy">
          <p className="eyebrow">A little more personal</p>
          <h2>Great appliances deserve <em>great service.</em></h2>
          <p>
            From comparing features to asking for your best price, our team is
            ready to help you choose the right appliance for your home.
          </p>
          <a className="button button-dark" href="/contact-us">Talk to our team <span aria-hidden="true">↗</span></a>
        </div>
      </section> */}

      {/* <section className="contact-banner" id="contact">
        <div>
          <p className="eyebrow">Looking for a better price?</p>
          <h2>Let&apos;s find the right fit<br /><em>for your home.</em></h2>
        </div>
        <Link className="button button-light" href="/products">Browse appliances <span aria-hidden="true">↗</span></Link>
      </section> */}

      <SiteFooter
        centerText="© beingstones | Proudly Serving Since 2012"
      />
    </main>
  );
}

async function HomeCatalogSection() {
  const { categories } = await getCatalogData();
  const topLevelCategories = categories.filter((category) => !category.parent_id);
  const products = topLevelCategories.slice(0, 4);

  return (
    <>
      <section className="category-showcase" id="categories" aria-label="Home appliance categories">
        <HomeCategoryBrowser categories={categories} />
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Thoughtfully made, ready for your home</p>
            <h2>Appliances for<br /><em>everyday living.</em></h2>
          </div>
          <Link className="text-link" href="/products">View all products <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="product-grid">
          {products.map((product, index) => (
            <Link
              className="product-card"
              href={`/products#${product.id}`}
              key={product.name}
            >
              <div
                className="product-image"
                role="img"
                aria-label={product.name}
                style={{ backgroundImage: `url("${product.image_url}")` }}
              >
                <span className="product-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="product-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="product-info">
                <div><h3>{product.name}</h3><p>{product.description}</p></div>
                <span aria-hidden="true">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

async function HomeTestimonialsSection() {
  const testimonials = await getTestimonials();

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="testimonials-heading">
        <p className="eyebrow">Good words from our customers</p>
        <h2>Made better by <em>you.</em></h2>
        <p>Hear from people who found the right fit for their home with our team.</p>
      </div>
      <div className="testimonial-grid">
        {testimonials.map((testimonial) => (
          <article className="testimonial-card" key={testimonial.id}>
            <span className="testimonial-quote-mark" aria-hidden="true">“</span>
            <blockquote>{testimonial.content}</blockquote>
            <div className="testimonial-author">
              <strong>{testimonial.customer_name}</strong>
              {testimonial.customer_title && <span>{testimonial.customer_title}</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

async function KitchenGallerySection() {
  const images = await getKitchenGalleryImages();

  return (
    <HomeGallerySection
      emptyMessage="Add your kitchen photos from the “Kitchen with us” section in admin."
      images={images}
      title="Kitchen with us"
    />
  );
}

async function HomeDesignGallerySection() {
  const images = await getDesignGalleryImages();

  return (
    <HomeGallerySection
      emptyMessage="Add your design photos from the “Design your home” section in admin."
      images={images}
      title="Design your home"
    />
  );
}

function HomeGallerySection({
  emptyMessage,
  images,
  title,
}: {
  emptyMessage: string;
  images: { id: string; image_url: string; alt_text: string }[];
  title: string;
}) {
  return (
    <section className="kitchen-gallery-section" aria-label={title}>
      <div className="kitchen-gallery-inner">
        <h2>{title}</h2>
        {images.length > 0 ? (
          <div className="kitchen-gallery-grid">
            {images.map((image) => (
              <div
                aria-label={image.alt_text}
                className="kitchen-gallery-image"
                key={image.id}
                role="img"
                style={{ backgroundImage: `url("${image.image_url}")` }}
              />
            ))}
          </div>
        ) : (
          <p className="kitchen-gallery-empty">{emptyMessage}</p>
        )}
      </div>
    </section>
  );
}
