"use client";

import { useEffect, useRef } from "react";
import c from "./CursorGlow.module.css";

const INTERACTIVE = "a, button, input, textarea, select, [role='button']";

/**
 * A soft brand-gradient spotlight that glides after the native cursor and
 * brightens over interactive elements. The system cursor stays visible.
 *
 * Perf: no React state — position is eased in a rAF loop that writes a single
 * transform and stops as soon as the glow has caught up with the pointer.
 * Disabled on touch devices and for users who prefer reduced motion.
 */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let tx = -500, ty = -500; // target (pointer)
    let x = tx, y = ty;       // current (eased)
    let raf = 0;

    const tick = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!el.dataset.visible) {
        // first move: jump straight there instead of flying in from off-screen
        x = tx; y = ty;
        el.dataset.visible = "1";
      }
      el.dataset.active = (e.target as Element | null)?.closest?.(INTERACTIVE) ? "1" : "";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => { delete el.dataset.visible; };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <div ref={ref} className={c.glow} aria-hidden="true" />;
}
