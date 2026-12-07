"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { useRef, type ReactNode } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";

const EMAIL = "abdallaahnoor@gmail.com";
const [EMAIL_USER, EMAIL_DOMAIN] = EMAIL.split("@");
const WHATSAPP_URL = "https://wa.me/201025047619";

interface ContactLinksProps {
  /**
   * When the staggered reveal begins, in seconds. Kept in sync with the
   * surrounding section timeline (header 0.4 → rows 0.6).
   */
  delay?: number;
}

// Per-row reveal mirrors <ScrollReveal /> (y: 8, blur: 4, easeOut, 0.4s) so
// every animated block across sections shares the same motion "feel".
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const listVariants: Variants = {
  hidden: {},
  show: (delay: number) => ({
    transition: { staggerChildren: 0.1, delayChildren: delay },
  }),
};

// Plain text link: no decoration at rest, a thin underline on hover / focus.
const linkClass =
  "rounded-sm underline decoration-transparent decoration-1 underline-offset-[0.3em] transition-colors hover:decoration-foreground/50 focus-visible:decoration-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-4";

// External link with a small ↗ — visible on touch screens where there's no hover.
function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group/link inline-flex items-center gap-0.5 ${linkClass}`}
    >
      {children}
      <HugeiconsIcon
        icon={ArrowUpRight01Icon}
        className="size-3.5 text-muted-foreground transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
      />
    </a>
  );
}

export default function ContactLinks({ delay = 0.6 }: ContactLinksProps) {
  const t = useTranslations("contact");
  const listRef = useRef<HTMLDListElement>(null);
  const isInView = useInView(listRef, { once: true, margin: "-10% 0px" });
  const shouldReduceMotion = useReducedMotion();

  const mailto = `mailto:${EMAIL}`;

  const profiles = [
    { label: t("links.linkedin"), href: "https://linkedin.com/in/abdallahnoor" },
    { label: t("links.github"), href: "https://github.com/abdallanoor" },
    {
      label: t("links.instagram"),
      href: "https://www.instagram.com/abdallahanoor",
    },
  ];

  // Label / value rows, like the contact block at the end of a letter.
  const rows: { term: string; value: ReactNode }[] = [
    {
      term: t("labels.email"),
      value: (
        // <wbr> after the "@": on very small phones (~320px) the address
        // breaks cleanly into "name@ / gmail.com" instead of overflowing.
        <a href={mailto} dir="ltr" className={linkClass}>
          {EMAIL_USER}@<wbr />
          {EMAIL_DOMAIN}
        </a>
      ),
    },
    {
      term: t("labels.whatsapp"),
      value: (
        // Link only — the phone number itself isn't shown on the page
        <ExternalLink href={WHATSAPP_URL}>{t("whatsappLink")}</ExternalLink>
      ),
    },
    {
      term: t("labels.profiles"),
      value: (
        <span className="flex flex-wrap gap-x-4 gap-y-1 lg:gap-x-6">
          {profiles.map((p) => (
            <ExternalLink key={p.href} href={p.href}>
              {p.label}
            </ExternalLink>
          ))}
        </span>
      ),
    },
  ];

  const motionProps = shouldReduceMotion
    ? {}
    : {
        variants: listVariants,
        custom: delay,
        initial: "hidden",
        animate: isInView ? "show" : "hidden",
      };
  const rowProps = shouldReduceMotion ? {} : { variants: rowVariants };

  // One shared label column (subgrid): it sizes to the longest label in either
  // language, so every value starts on the same line in EN and AR.
  return (
    <motion.dl
      ref={listRef}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 divide-y divide-border md:grid-cols-[minmax(6rem,auto)_minmax(0,1fr)] md:gap-x-8 lg:grid-cols-[minmax(7rem,auto)_minmax(0,1fr)] lg:gap-x-10"
      {...motionProps}
    >
      {rows.map((row) => (
        <motion.div
          key={row.term}
          {...rowProps}
          className="group col-span-2 grid grid-cols-subgrid items-baseline py-4 first:pt-0 last:pb-0 md:py-5"
        >
          <dt className="text-sm text-muted-foreground transition-colors group-has-[a:hover]:text-foreground">
            {row.term}
          </dt>
          <dd className="font-thmanyah-serif-text text-base text-foreground lg:text-lg">
            {row.value}
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  );
}
