"use client";

import { useLocale, useTranslations } from "next-intl";
import { ScrollReveal } from "@/components/scroll-reveal";

export default function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  // Current year, so the copyright never goes stale (Arabic-Indic digits in Arabic)
  const year = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en", {
    useGrouping: false,
  }).format(new Date().getFullYear());

  return (
    <footer className="pb-24 md:pb-0">
      <div className="container flex flex-col items-center gap-3 py-8 text-sm text-muted-foreground">
        {/* Same scroll fade-in as the other sections. margin "0px" because the
            footer sits at the very bottom of the page, where the default -10%
            margin could stop it from ever triggering. */}
        <ScrollReveal delay={0.2} options={{ margin: "0px" }}>
          {/* Small hand-drawn squiggle instead of a straight full-width border */}
          <svg
            aria-hidden
            className="h-2.5 w-12 text-foreground/30"
            viewBox="0 0 48 10"
            fill="none"
          >
            <path
              d="M2 5 Q 7 1 12 5 T 22 5 T 32 5 T 42 5 T 46 5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </ScrollReveal>
        <ScrollReveal delay={0.35} options={{ margin: "0px" }}>
          <p>{t("copyright", { year })}</p>
        </ScrollReveal>
      </div>
    </footer>
  );
}
