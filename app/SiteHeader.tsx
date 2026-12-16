import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

type SiteHeaderProps = {
  activePage?: "products" | "contact";
};

const navigationLinks = [
  { href: "/products", label: "Products", page: "products" },
  { href: "/#categories", label: "Categories" },
  { href: "/#inspiration", label: "Our promise" },
  { href: "/contact-us", label: "Contact", page: "contact" },
] as const;

export function SiteHeader({ activePage }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Beingstones home">
        <BrandLogo priority />
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {navigationLinks.map((item) => {
          const isActive = "page" in item && item.page === activePage;

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={isActive ? "active" : undefined}
              href={item.href}
              key={item.label}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="header-actions">
        <Link className="header-cta" href="/contact-us">
          Talk to us <span aria-hidden="true">↗</span>
        </Link>
        <details className="mobile-menu">
          <summary aria-label="Open navigation menu">
            <span></span>
            <span></span>
          </summary>
          <nav aria-label="Mobile navigation">
            {navigationLinks.map((item) => (
              <Link href={item.href} key={item.label}>
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
