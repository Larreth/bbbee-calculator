"use client";

import { useState } from "react";
import { track } from "@/lib/format";
import { FAQ_ITEMS } from "@/lib/faq";

export function FAQ() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-display text-[var(--navy)] mb-4">
        Frequently asked questions
      </h2>
      {FAQ_ITEMS.map((item) => {
        const open = openSlug === item.slug;
        return (
          <div
            key={item.slug}
            className="border border-[var(--border)] rounded-lg overflow-hidden bg-white"
          >
            <button
              type="button"
              className="w-full flex items-start justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--muted)]"
              onClick={() => {
                setOpenSlug(open ? null : item.slug);
                if (!open) track("faq_expanded", { slug: item.slug });
              }}
              aria-expanded={open}
            >
              <span className="font-medium text-[var(--navy)]">{item.q}</span>
              <span className="text-[var(--purple)] text-xl shrink-0">
                {open ? "−" : "+"}
              </span>
            </button>
            {open ? (
              <div className="px-5 pb-5 text-sm text-gray-700 leading-relaxed border-t border-[var(--border)]">
                <p className="pt-4">{item.a}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
