"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ServiceGlobeItem } from "./types";
import styles from "./serviceWarpTransition.module.css";

type ServiceWarpTransitionProps = {
  item: ServiceGlobeItem | null;
  onMidpoint: () => void;
  onFinished: () => void;
};

/**
 * Full-screen "warp" overlay shown for the moment between clicking a globe
 * card and landing on its detail section — otherwise a card click just
 * triggers a plain scrollIntoView with nothing to look at while the page
 * moves. Screen flashes to the service's color, a burst of rings and
 * radial streak lines rushes outward from the clicked card's icon (a quick
 * sci-fi "jump to warp" beat), then the same rings contract back down as
 * it reveals the destination underneath — the scroll itself happens via
 * onMidpoint, fired at the moment full opacity hides it, so no scroll
 * motion is ever visible mid-transition.
 *
 * Portaled to document.body for the same reason the old detail modal was
 * (see ServiceGlobe.tsx history): the globe section sits inside ancestor
 * `position: relative` stacking contexts that would otherwise cap this
 * below the fixed site header regardless of z-index.
 */
const BURST_DURATION = 0.85;

const noopSubscribe = () => () => {};
const getBody = () => document.body;
const getNoBody = () => null;

export default function ServiceWarpTransition({ item, onMidpoint, onFinished }: ServiceWarpTransitionProps) {
  // document.body on the client, null during SSR — no setState-in-effect.
  const portalTarget = useSyncExternalStore(noopSubscribe, getBody, getNoBody);
  const reducedMotion = useReducedMotion() ?? false;
  const firedRef = useRef(false);

  useEffect(() => {
    if (!item) {
      firedRef.current = false;
      return;
    }
    // Reduced motion: a quick crossfade rather than the full burst, so the
    // midpoint (where the actual scroll happens, hidden behind the overlay)
    // lands much sooner too. onFinished fires once the whole overlay
    // lifetime (burst + its own fade-out) is over, telling the parent it's
    // safe to clear `item` and unmount this — nothing else drives that,
    // since the parent has no other signal for "the burst is done."
    const totalMs = reducedMotion ? 500 : BURST_DURATION * 1000 + 280;
    const midpointDelay = reducedMotion ? 90 : BURST_DURATION * 1000 * 0.4;
    const midpointTimer = setTimeout(() => {
      if (!firedRef.current) {
        firedRef.current = true;
        onMidpoint();
      }
    }, midpointDelay);
    const finishTimer = setTimeout(onFinished, totalMs);
    return () => {
      clearTimeout(midpointTimer);
      clearTimeout(finishTimer);
    };
  }, [item, onMidpoint, onFinished, reducedMotion]);

  if (!portalTarget) return null;

  const Icon = item?.icon;

  return createPortal(
    <AnimatePresence>
      {item && Icon && (
        <motion.div
          className={styles.overlay}
          style={{ ["--warp-color" as string]: item.color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.28, ease: "easeOut" }}
          aria-hidden
        >
          {reducedMotion ? (
            <motion.div
              className={styles.core}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.5, times: [0, 0.4, 1], ease: "easeInOut" }}
            >
              <Icon size={40} strokeWidth={1.5} />
            </motion.div>
          ) : (
            <>
              <motion.div
                className={styles.flash}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.9, 0] }}
                transition={{ duration: BURST_DURATION, times: [0, 0.35, 1], ease: "easeInOut" }}
              />

              <div className={styles.streaks} />

              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className={styles.ring}
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 5.5, opacity: 0 }}
                  transition={{ duration: BURST_DURATION, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}

              <motion.div
                className={styles.core}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 1.15, 0.7], opacity: [0, 1, 0] }}
                transition={{ duration: BURST_DURATION, times: [0, 0.4, 1], ease: "easeInOut" }}
              >
                <Icon size={40} strokeWidth={1.5} />
              </motion.div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    portalTarget
  );
}
