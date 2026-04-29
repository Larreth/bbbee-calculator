"use client";

import { track } from "@/lib/format";

export function CTABox() {
  return (
    <section className="border border-[var(--border)] rounded-lg p-7 bg-[var(--muted)]">
      <h3 className="text-xl font-display text-[var(--navy)]">
        Want to model this against your actual cohort plan?
      </h3>
      <p className="mt-2 text-gray-700 leading-relaxed">
        Our team can run your real numbers — including QCTO learning pathway
        mapping, Bankseta application support, and a placement projection for
        any cohort design.
      </p>
      <div className="mt-5">
        <a
          href="https://calendly.com/melsoft/strategy"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("book_call_clicked")}
          className="inline-flex items-center px-5 py-2.5 bg-[var(--navy)] text-white rounded-md font-medium hover:opacity-90"
        >
          Book a Free Consultation
        </a>
      </div>
    </section>
  );
}
