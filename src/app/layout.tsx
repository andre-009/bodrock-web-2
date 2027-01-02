import type { Metadata } from "next";
import Script from "next/script";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import "./home.css";
import "./agency.css";

const indexingEnabled = process.env.SITE_ENV === "production" && process.env.ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://bodrockwebdesign.com"),
  icons: { icon: "/images/bodrock-symbol.png", apple: "/images/bodrock-symbol.png" },
  openGraph: { siteName: "Bodrock Web Design", images: [{ url: "/images/studio-glass.webp", alt: "Bodrock glass-inspired artwork" }] },
  title: { default: "Bodrock Web Design", template: "%s | Bodrock Web Design" },
  description: "Bodrock Web Design engineers software, digital products and intelligent automation for businesses. Explore services and selected work.",
  robots: { index: indexingEnabled, follow: indexingEnabled, googleBot: { index: indexingEnabled, follow: indexingEnabled } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={GeistSans.variable + " " + GeistMono.variable} suppressHydrationWarning>
      <body className="min-h-svh antialiased">
        <Script id="bodrock-theme" strategy="beforeInteractive">{`try { const saved = localStorage.getItem("bodrock-theme"); const choice = saved === "dark" || saved === "light" ? saved : "system"; document.documentElement.dataset.themePreference = choice; document.documentElement.dataset.theme = choice === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : choice; } catch {}`}</Script>
        {children}
      </body>
    </html>
  );
}
