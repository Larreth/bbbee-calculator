import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "B-BBEE Skills Development & Procurement Calculator | Free Tool for SA CHROs | Melsoft",
  description:
    "Calculate the dual scorecard impact of your training spend under the 2019 Amended B-BBEE Codes. See Skills Development points and Preferential Procurement recognition separately. Free, no signup. Built by Melsoft, a Level 1 QCTO-accredited training partner.",
  metadataBase: new URL("https://melsoft.org"),
  alternates: {
    canonical: "/tools/skills-development-calculator",
  },
  openGraph: {
    title:
      "B-BBEE Skills Development & Procurement Calculator | Free Tool for SA CHROs",
    description:
      "Model the dual scorecard impact of your training spend under the 2019 Amended B-BBEE Codes — Skills Development points and Preferential Procurement recognition, side by side.",
    url: "https://melsoft.org/tools/skills-development-calculator",
    siteName: "Melsoft",
    type: "website",
    locale: "en_ZA",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "B-BBEE Skills Development & Procurement Calculator by Melsoft",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "B-BBEE Skills Development & Procurement Calculator",
    description:
      "Free dual-scorecard calculator for South African CHROs, on the 2019 Amended B-BBEE Codes.",
    images: ["/og-image.png"],
  },
};

const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-ZA"
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[var(--navy)]">
        {children}
        {plausibleDomain ? (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
