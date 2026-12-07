"use client";

import { useEffect, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon01Icon, Sun02Icon } from "@hugeicons/core-free-icons";
import { useRouter, usePathname } from "@/i18n/routing";
import { transitionLocale, transitionTheme } from "@/lib/view-transition";

// Plain, quiet controls for the top corner of the hero: no glass, no border —
// just a word and an icon that fill softly on hover, like the rest of the site.
const btn =
  "flex h-9 cursor-pointer select-none items-center justify-center rounded-full text-sm text-foreground/80 transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default";

export default function HeroControls() {
  const t = useTranslations("header");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Warm the other language's page ahead of time. The page is frozen while the
  // transition waits for the new language to render, so this is what removes the lag.
  const prefetchOther = () => {
    try {
      router.prefetch(pathname, { locale: locale === "en" ? "ar" : "en" });
    } catch {}
  };
  useEffect(() => {
    const id = setTimeout(prefetchOther, 1500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, pathname]);

  const isDark = mounted && resolvedTheme === "dark";
  const next = locale === "en" ? "ar" : "en";
  const targetLabel = next === "ar" ? "العربية" : "English";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
      className="absolute end-4 top-4 z-20 flex items-center gap-1 md:end-6 md:top-6"
    >
      <button
        onClick={() => {
          if (isPending) return;
          transitionLocale(() =>
            startTransition(() => router.replace(pathname, { locale: next })),
          );
        }}
        disabled={isPending}
        aria-label={`Switch language to ${targetLabel}`}
        title={`Switch to ${targetLabel}`}
        className={`${btn} px-3.5 font-medium ${isPending ? "opacity-50" : ""}`}
      >
        {targetLabel}
      </button>

      <button
        onClick={(e) => {
          if (!mounted) return;
          transitionTheme(e.currentTarget, () =>
            setTheme(isDark ? "light" : "dark"),
          );
        }}
        aria-label={t("toggleTheme")}
        title={t("toggleTheme")}
        className={`${btn} w-9`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
            transition={{ duration: 0.18 }}
            className="flex"
          >
            <HugeiconsIcon
              icon={isDark ? Moon01Icon : Sun02Icon}
              className="size-[1.1rem]"
            />
          </motion.span>
        </AnimatePresence>
      </button>
    </motion.div>
  );
}
