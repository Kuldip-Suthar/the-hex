"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HEX_PATHS, HEX_VIEWBOX, HexAgencyLine, HexDefs } from "./HexLogo";

/**
 * Entrance for the HEX Agency logo: the H flies in from the left, the X from
 * the right, the three gradient bars of the E slide in one after another, and
 * the "AGENCY" line fades up last — snapping together with a slight overshoot.
 */
export default function HeroLogoAssemble({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const settle = [0.34, 1.56, 0.64, 1] as const; // back-out ease for the "snap" feel
  const reduceMotion = useReducedMotion();
  const dur = reduceMotion ? 0.4 : 1.0;

  const from = (x: number, y = 0) => (reduceMotion ? { opacity: 0 } : { x, y, opacity: 0 });
  const settled = reduceMotion ? { opacity: 1 } : { x: 0, y: 0, opacity: 1 };

  return (
    <svg
      viewBox={HEX_VIEWBOX}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="HEX Agency — Web & App Development"
      style={{ color: "var(--p2-text, var(--text-primary))", overflow: "visible" }}
    >
      <HexDefs id={id} />

      {/* H — enters from the left */}
      <motion.path
        d={HEX_PATHS.h}
        fill="currentColor"
        initial={from(-260)}
        animate={settled}
        transition={{ duration: dur, delay: 0.3, ease: settle }}
      />

      {/* X — enters from the right */}
      <motion.g initial={from(260)} animate={settled} transition={{ duration: dur, delay: 0.3, ease: settle }}>
        <path d={HEX_PATHS.xCross} fill="currentColor" mask={`url(#${id}-x)`} />
        <path d={HEX_PATHS.xMain} fill="currentColor" />
      </motion.g>

      {/* E — three gradient bars, staggered */}
      {(
        [
          [HEX_PATHS.eTop, "t"],
          [HEX_PATHS.eMid, "m"],
          [HEX_PATHS.eBot, "b"],
        ] as const
      ).map(([d, g], i) => (
        <motion.path
          key={g}
          d={d}
          fill={`url(#${id}-${g})`}
          initial={from(0, -120)}
          animate={settled}
          transition={{ duration: dur * 0.8, delay: 0.75 + i * 0.12, ease: settle }}
        />
      ))}

      {/* AGENCY line — fades up last */}
      <motion.g
        initial={from(0, 30)}
        animate={settled}
        transition={{ duration: 0.6, delay: reduceMotion ? 0.2 : 1.3, ease: "easeOut" }}
      >
        <HexAgencyLine />
      </motion.g>
    </svg>
  );
}
