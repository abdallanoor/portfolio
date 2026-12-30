"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useLocale } from "next-intl";

// Always one line. The vw sizes keep the full name inside narrow phones.
const NAME_CLASS =
  "font-sans text-[clamp(2rem,10.5vw,7.2rem)] font-black leading-[0.92] rtl:leading-[1.1] tracking-tighter text-primary rtl:text-[clamp(2.75rem,14.5vw,10rem)] whitespace-nowrap";

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.2 } },
};

const wordVariants: Variants = {
  hidden: { opacity: 0, y: "40%", filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * Staggered display name: words appear one after another on load, the same way
 * in both languages (Arabic is cursive, so it can't be split into letters).
 * Honours prefers-reduced-motion (renders instantly, no stagger).
 */
export default function HeroName({ name }: { name: string }) {
  const reduceMotion = useReducedMotion();
  const locale = useLocale();

  if (reduceMotion) {
    return (
      <h1 className={NAME_CLASS}>
        <span className="block">{name}</span>
      </h1>
    );
  }

  return (
    <motion.h1
      // Re-key on locale so the reveal replays cleanly when EN/AR switches.
      key={locale}
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={NAME_CLASS}
    >
      {/* Unsplit copy for screen readers + SEO */}
      <span className="sr-only">{name}</span>
      <span aria-hidden className="block">
        {name.split(/(\s+)/).map((token, i) =>
          /^\s*$/.test(token) ? (
            token
          ) : (
            // The padding (cancelled by the margin) keeps the shadda and the tail
            // of the ر inside the box; browsers can clip a filtered element to it,
            // which made those parts pop in only once the blur finished.
            <motion.span
              key={i}
              variants={wordVariants}
              className="-m-[0.5em] inline-block p-[0.5em]"
            >
              {token}
            </motion.span>
          ),
        )}
      </span>
    </motion.h1>
  );
}
