import { Calculator } from "@/components/Calculator";
import { CTABox } from "@/components/CTABox";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";
import { Methodology } from "@/components/Methodology";
import { FAQ_ITEMS } from "@/lib/faq";

export default function Page() {
  const webAppLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "B-BBEE Skills Development & Procurement Calculator",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (web)",
    url: "https://melsoft.org/tools/skills-development-calculator",
    description:
      "Free dual-scorecard B-BBEE calculator for South African CHROs. Models Skills Development points and Preferential Procurement recognition under the 2019 Amended Generic Codes.",
    creator: {
      "@type": "Organization",
      name: "Melsoft",
      url: "https://melsoft.org",
    },
    offers: { "@type": "Offer", price: "0", priceCurrency: "ZAR" },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <header className="border-b border-[var(--border)]">
        <div className="max-w-3xl mx-auto px-5 py-4">
          <a href="https://melsoft.org" className="flex items-center gap-2">
            <span
              aria-hidden
              className="inline-block w-7 h-7 bg-[var(--navy)] rounded-sm"
            />
            <span className="font-display text-lg text-[var(--navy)]">
              Melsoft
            </span>
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-7 md:py-10">
        <section className="mb-7">
          <h1 className="text-3xl md:text-5xl font-display text-[var(--navy)] leading-tight">
            See what your training spend really earns you on the B-BBEE
            scorecard.
          </h1>
          <p className="mt-4 text-lg text-gray-700 leading-relaxed">
            The same Rand of training spend earns on two different scorecards,
            through two different rules. This tool shows both, in 30 seconds.
          </p>
        </section>

        <Calculator />

        <section className="mt-9">
          <CTABox />
        </section>

        <section id="methodology" className="mt-9 scroll-mt-6">
          <Methodology />
        </section>

        <section id="faq" className="mt-9 scroll-mt-6">
          <FAQ />
        </section>
      </main>

      <Footer />
    </>
  );
}
