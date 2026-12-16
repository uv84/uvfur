import { Suspense } from "react";
import Link from "next/link";
import {
  getCatalogData,
  getDesignGalleryImages,
  getFeaturedTestimonials,
  getKitchenGalleryImages,
  getTestimonialSummary,
} from "@/lib/catalog";
import { BrandShowcase } from "./BrandShowcase";
import { HeroCarousel } from "./HeroCarousel";
import { HomeCategoryBrowser } from "./HomeCategoryBrowser";
import { ReviewSubmissionButton } from "./ReviewSubmissionButton";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SupportRequestButton } from "./SupportRequestButton";
import { HOME_CATEGORY_TILES } from "@/lib/home-categories";

const dummyDesignImages = [
  { id: "design-dummy-1", image_url: "/design-gallery/design-1.jpg", alt_text: "Design your home preview" },
  { id: "design-dummy-2", image_url: "/design-gallery/design-2.jpg", alt_text: "Design your home preview" },
  { id: "design-dummy-3", image_url: "/design-gallery/design-3.jpg", alt_text: "Design your home preview" },
  { id: "design-dummy-4", image_url: "/design-gallery/design-4.jpg", alt_text: "Design your home preview" },
  { id: "design-dummy-5", image_url: "/design-gallery/design-5.jpg", alt_text: "Design your home preview" },
  { id: "design-dummy-6", image_url: "/design-gallery/design-6.jpg", alt_text: "Design your home preview" },
];

export default function Home() {
  const catalogData = getCatalogData();

  return (
    <main>
      <div className="announcement">
        <span>Better appliances. Better prices.</span>
        <a href="#products">Discover our collection <span aria-hidden="true">↗</span></a>
      </div>

      <SiteHeader />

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

      <BrandShowcase />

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
        <HomeCatalogSection catalogData={catalogData} />
      </Suspense>

      <HomeSupportSection />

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
              <h3>Commercial contracts</h3>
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
              <h3>Life time repair support</h3>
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
        centerText="© beingstones | Proudly Serving Since 1999"
      />
    </main>
  );
}

function HomeSupportSection() {
  const rawWhatsAppNumber =
    process.env.WHATSAPP_BUSINESS_NUMBER?.trim() ?? "";
  const configuredWhatsAppNumber =
    rawWhatsAppNumber.replace(/\D/g, "");
  const hasValidWhatsAppNumber =
    /^\+?[1-9][\d\s().-]*$/.test(rawWhatsAppNumber) &&
    configuredWhatsAppNumber.length >= 8 &&
    configuredWhatsAppNumber.length <= 15;
  const whatsappHref =
    hasValidWhatsAppNumber
      ? `https://wa.me/${configuredWhatsAppNumber}?text=${encodeURIComponent("Hello, I need help with an appliance.")}`
      : "/contact-us";
  const supportItems = [
    {
      title: "Purchased registration",
      description: "Register your purchased appliance for warranty and support.",
      icon: "registration",
      requestType: "purchased_registration",
    },
    {
      title: "Commercial appliances support",
      description: "Find trusted troubleshooting and support for commercial appliances.",
      icon: "support",
      requestType: "commercial_appliance_support",
    },
    {
      title: "Repair request",
      description: "Request a repair service and arrange support conveniently online.",
      icon: "repair",
      requestType: "repair_request",
    },
    {
      title: "Repair call rates",
      description: "Connect with our service team and discuss repair call rates.",
      icon: "call",
      requestType: "repair_request",
      showRepairRates: true,
      requestTitle: "Repair request",
    },
    {
      title: "WhatsApp",
      description: "Chat with our support team on WhatsApp for quick help.",
      icon: "whatsapp",
      href: whatsappHref,
    },
    {
      title: "Email us",
      description: "Send us an email and our team will get back to you.",
      icon: "email",
      href: "mailto:dummy@example.com?subject=Support%20request",
    },
  ] as const;

  return (
    <section className="support-section" aria-labelledby="support-heading">
      <div className="support-panel">
        <div className="support-heading">
          <div>
            <p className="eyebrow">We&apos;re here to provide all the help you need</p>
            <h2 id="support-heading">Need help?</h2>
          </div>
          <span className="support-kicker">Support, all the way</span>
        </div>
        <div className="support-grid">
          {supportItems.map((item) => {
            const content = (
              <>
                <span className={`support-icon support-icon-${item.icon}`} aria-hidden="true">
                  <SupportIcon type={item.icon} />
                </span>
                <span className="support-card-copy">
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </span>
                <span className="support-card-arrow" aria-hidden="true">→</span>
              </>
            );

            if ("requestType" in item) {
              return (
                <SupportRequestButton
                  categories={HOME_CATEGORY_TILES}
                  className="support-card support-card-button"
                  key={item.title}
                  requestTitle={"requestTitle" in item ? item.requestTitle : item.title}
                  requestType={item.requestType}
                  showRepairRates={"showRepairRates" in item && item.showRepairRates}
                >
                  {content}
                </SupportRequestButton>
              );
            }

            if ("href" in item) {
              return (
                <a className="support-card" href={item.href} key={item.title}>
                  {content}
                </a>
              );
            }

            return null;
          })}
        </div>
      </div>
    </section>
  );
}

function SupportIcon({ type }: { type: string }) {
  if (type === "registration") {
    return (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    );
  }

  if (type === "support") {
    return (
      <svg viewBox="0 0 24 24">
        <rect x="4" y="4" width="7" height="16" rx="1" />
        <rect x="13" y="4" width="7" height="7" rx="1" />
        <path d="M13 15h7M16.5 12v6" />
      </svg>
    );
  }

  if (type === "repair") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M14.5 5.5a4 4 0 0 0-5.2 5.2L4 16l4 4 5.3-5.3a4 4 0 0 0 5.2-5.2l-3 3-2.5-.5-.5-2.5 3-3Z" />
      </svg>
    );
  }

  if (type === "call") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M8 4 5 6c.5 6.5 6.5 12.5 13 13l2-3-4-2-2 2c-2.2-1-4-2.8-5-5l2-2-3-5Z" />
      </svg>
    );
  }

  if (type === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M5 19l1.2-4A7 7 0 1 1 9 18l-4 1Z" />
        <path d="M9 9c.5 2.5 2.5 4.5 5 5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24">
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

async function HomeCatalogSection({
  catalogData,
}: {
  catalogData: ReturnType<typeof getCatalogData>;
}) {
  const { categories } = await catalogData;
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
  const [testimonials, summary] = await Promise.all([
    getFeaturedTestimonials(),
    getTestimonialSummary(),
  ]);

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="testimonials-heading">
        <p className="eyebrow">Good words from our customers</p>
        <h2>Made better by <em>you.</em></h2>
        <p>Hear from people who found the right fit for their home with our team.</p>
        <div className="testimonial-rating-summary">
          {summary.reviewCount > 0 ? (
            <>
              <TestimonialStars rating={Math.round(summary.averageRating)} />
              <span>
                <strong>{summary.averageRating.toFixed(1)} out of 5</strong>
                <span aria-hidden="true"> · </span>
                Based on {summary.reviewCount}{" "}
                {summary.reviewCount === 1 ? "review" : "reviews"}
              </span>
            </>
          ) : (
            <span>Be the first to share your experience.</span>
          )}
        </div>
      </div>
      <div className="testimonial-grid">
        {testimonials.map((testimonial) => (
          <article className="testimonial-card" key={testimonial.id}>
            <div className="testimonial-card-rating">
              <span className="testimonial-quote-mark" aria-hidden="true">“</span>
              <TestimonialStars rating={testimonial.rating} />
            </div>
            <blockquote>{testimonial.content}</blockquote>
            <div className="testimonial-author">
              <strong>{testimonial.customer_name}</strong>
            </div>
          </article>
        ))}
      </div>
      {testimonials.length === 0 && (
        <p className="testimonial-empty">Your story could be featured here.</p>
      )}
      <div className="testimonial-review-cta">
        <p>Had a great experience with us?</p>
        <ReviewSubmissionButton />
      </div>
    </section>
  );
}

function TestimonialStars({ rating }: { rating: number }) {
  return (
    <span
      aria-label={`${rating} out of 5 stars`}
      className="testimonial-stars"
      role="img"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          className={star <= rating ? "is-filled" : ""}
          key={star}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </span>
  );
}

async function KitchenGallerySection() {
  const images = await getKitchenGalleryImages();

  return (
    <HomeGallerySection
      emptyMessage="Add your kitchen photos from the “Kitchen with us” section in admin."
      images={images}
      subtitle="Beautiful spaces, designed around your lifestyle."
      title="Kitchen with us"
      titleEmphasis="us"
    />
  );
}

async function HomeDesignGallerySection() {
  const databaseImages = await getDesignGalleryImages();
  const images = databaseImages.length > 0 ? databaseImages : dummyDesignImages;

  return (
    <HomeGallerySection
      emptyMessage="Add your design photos from the “Design your home” section in admin."
      images={images}
      subtitle="Thoughtful details, created for the way you live."
      title="Design your home"
      titleEmphasis="home"
    />
  );
}

function HomeGallerySection({
  emptyMessage,
  images,
  subtitle,
  title,
  titleEmphasis,
}: {
  emptyMessage: string;
  images: { id: string; image_url: string; alt_text: string }[];
  subtitle?: string;
  title: string;
  titleEmphasis: string;
}) {
  return (
    <section className="kitchen-gallery-section" aria-label={title}>
      <div className="kitchen-gallery-inner">
        <h2>
          {title.slice(0, title.length - titleEmphasis.length).trimEnd()}{" "}
          <em>{titleEmphasis}</em>
        </h2>
        {subtitle && <p className="kitchen-gallery-subtitle">{subtitle}</p>}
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
