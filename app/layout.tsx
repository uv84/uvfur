import type { Metadata } from "next";
import { getSiteOrigin } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  alternates: {
    canonical: "/",
  },
  title: "Beingstones | Home Appliances, Personal Service",
  description:
    "Discover home appliances and ask our team for your best price. Thoughtful service for your home.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
