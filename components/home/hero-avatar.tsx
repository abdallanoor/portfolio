"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Memoji as a tilted polaroid sticker pinned to the top-end corner of the
 * name, opposite the "Hello, I'm" greeting.
 *
 * - A piece of "tape" holds the card.
 * - Fades in on load, then idles statically.
 * - Straightens upright and lifts smoothly on hover; honours prefers-reduced-motion.
 */
export default function HeroAvatar({ delay = 0.35 }: { delay?: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      // Simple: fades in while rising a few pixels.
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="relative z-20 w-[clamp(9rem,24vw,14rem)] lg:w-[clamp(13rem,20vw,17rem)]"
    >
      <motion.div
        // Hover straightens the card (the +4° cancels the outer -4° tilt) and lifts it up.
        whileHover={
          reduceMotion ? undefined : { scale: 1.05, rotate: 4, y: -10 }
        }
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 22,
        }}
        className="relative cursor-pointer rounded-[3px] bg-card p-2 shadow-xl ring-1 ring-foreground/10 transition-shadow duration-300 hover:shadow-2xl"
      >
        {/* Strip of tape pinning the polaroid to the page */}
        <span
          aria-hidden
          className="absolute start-1/2 top-0 h-5 w-16 -translate-x-1/2 -translate-y-1/2 rotate-[-7deg] rounded-[1px] bg-foreground/10 shadow-sm backdrop-blur-[2px] rtl:translate-x-1/2"
        />

        {/* Photo — full 3:4 frame, nothing cropped */}
        <div className="aspect-[3/4] overflow-hidden rounded-[2px] bg-muted">
          <Image
            src="/abdallah.webp"
            alt=""
            width={1050}
            height={1400}
            priority
            className="size-full object-cover"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
