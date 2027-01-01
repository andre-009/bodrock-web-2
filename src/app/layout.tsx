import type { Metadata } from "next";
import Script from "next/script";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import "./home.css";
import "./agency.css";

const indexingEnabled = process.env.SITE_ENV === "production" && process.env.ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  title: { default: "Bodrock Web Design", template: "%s | Bodrock Web Design" },
  description: "Bodrock Web Design builds websites, online shops and workflow automations for businesses. Explore services and selected work.",
  robots: { index: indexingEnabled, follow: indexingEnabled, googleBot: { index: indexingEnabled, follow: indexingEnabled } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={GeistSans.variable + " " + GeistMono.variable} suppressHydrationWarning>
      <body className="min-h-svh antialiased">
        <Script id="bodrock-theme" strategy="beforeInteractive">{`try { const saved = localStorage.getItem("bodrock-theme"); document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch {}`}</Script>
        {children}
      </body>
    </html>
  );
}
