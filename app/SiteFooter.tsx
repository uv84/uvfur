import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

type SiteFooterProps = {
  centerText: ReactNode;
  rightText?: ReactNode;
  backToTop?: boolean;
};

export function SiteFooter({ centerText, rightText, backToTop = false }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <Link className="brand footer-brand" href="/" aria-label="Beingstones home">
        <BrandLogo />
      </Link>
      <p>{centerText}</p>
      <div className="footer-right">
        {rightText ? <span className="footer-right-text">{rightText}</span> : null}
        <Link className="footer-contact-link" href="/contact-us">
          Contact us
        </Link>
        {backToTop ? (
          <a className="footer-back-to-top" href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        ) : null}
        <nav className="footer-social" aria-label="Social media">
          <a href="#" aria-label="Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" />
            </svg>
          </a>
          <a href="#" aria-label="Facebook" title="Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M14 8.5V7.2c0-.7.5-1.2 1.2-1.2H18V2h-3.2C11.7 2 10 3.8 10 6.8v1.7H7V12h3v10h4V12h3.4l.6-3.5H14Z"
                fill="currentColor"
              />
            </svg>
          </a>
        </nav>
      </div>
    </footer>
  );
}
