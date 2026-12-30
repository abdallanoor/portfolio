"use client";

import { useTranslations } from "next-intl";

import { ScrollReveal } from "@/components/scroll-reveal";
import HeroName from "./hero-name";
import HeroAvatar from "./hero-avatar";
import HeroCta from "./hero-cta";
import HeroControls from "./hero-controls";

export default function Hero() {
  const t = useTranslations("hero");

  return (
    // Same inset rounded panel as Projects, so the page has one consistent shape language
    <section id="hero" className="p-3 md:p-6">
      <div className="relative mx-auto flex min-h-[calc(100svh-1.5rem)] md:min-h-[calc(100svh-3rem)] max-w-[1400px] flex-col justify-between overflow-hidden rounded-[2rem] bg-section pb-16 pt-28 md:rounded-[2.5rem] lg:pb-24 lg:pt-32">
        {/* Language + theme live here, pinned to the hero corner (replaces the floating nav) */}
        <HeroControls />
      {/* Main content area — vertically centred in the available space */}
      <div className="container flex flex-1 items-center">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16 sm:gap-20 lg:gap-12 xl:gap-24 w-full lg:py-0">
          {/* Text column — name block, then the CTAs right under it */}
          <div className="order-2 lg:order-1 flex shrink-0 flex-col items-center lg:items-start">
            {/* Text block — Name and hand-drawn annotations */}
            <div className="relative w-fit">
              {/* "Hello, I'm" — tucked into the top-start, overlapping the name */}
              <ScrollReveal className="absolute top-0 start-[5%] sm:start-[8%] z-10 -translate-y-[70%] rtl:-translate-y-[0%] max-sm:rtl:-translate-y-[60%] xl:rtl:translate-y-[60%]">
                <span className="font-hand inline-block text-xl max-sm:rtl:text-lg leading-none text-foreground sm:text-2xl md:text-3xl">
                  {t("greeting")}
                </span>
              </ScrollReveal>

              {/* Oversized display name with staggered reveal on load */}
              <HeroName name={t("name")} />

              {/* "software engineer" — tucked under the bottom-end of the name */}
              <ScrollReveal
                className="absolute bottom-0 end-[18%] z-10 translate-y-[70%] rtl:translate-y-[55%] max-sm:rtl:translate-y-[110%]"
                delay={0.55}
              >
                <span className="font-hand inline-block text-xl max-sm:rtl:text-lg leading-none text-foreground sm:text-2xl md:text-3xl">
                  {t("role")}
                </span>
              </ScrollReveal>
            </div>

            {/* Call-to-action buttons. Below lg these margins make the visible gap
                match the photo-to-name gap (Arabic marks overhang the text box,
                so it needs its own values). */}
            <ScrollReveal delay={0.8} className="mt-16 sm:mt-20 lg:mt-12 max-sm:rtl:mt-17 sm:max-lg:rtl:mt-14">
              <HeroCta />
            </ScrollReveal>
          </div>

          {/* Avatar block — polaroid sticker */}
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end items-center flex-1 w-full lg:w-auto">
            <HeroAvatar delay={0.65} />
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
