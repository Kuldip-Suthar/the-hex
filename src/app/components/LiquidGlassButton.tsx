"use client";

import Link from "next/link";
import {
  useCallback,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEventHandler,
  type PointerEvent,
  type ReactNode,
} from "react";
import { buildGlassMap, glassOpticsFor } from "./liquidGlass";
import LiquidGlassFilter from "./LiquidGlassFilter";
import s from "../shared.module.css";
import styles from "./LiquidGlassButton.module.css";

type Props = {
  children: ReactNode;
  /** The button's existing class (owns size, radius, type, spacing). Its fill/border/shadow are replaced by glass. */
  className?: string;
  style?: CSSProperties;
  /** Renders a Next.js <Link> when set, otherwise a <button>. */
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  "aria-label"?: string;
  /**
   * "theme" (default) sets the label to the theme text colour, as in the navbar
   * (white-on-cyan text would vanish on clear glass). "keep" leaves the host's colour.
   */
  labelColor?: "theme" | "keep";
  /** Selected state (e.g. a filter tab): the liquid stays full. Sets aria-pressed on <button>. */
  active?: boolean;
};

// Must match .liquidWave's negative inset in the CSS module.
const LIQUID_BLEED = 24;

/**
 * A button/link that IS a piece of liquid glass — the same lens as the
 * navbar's hover pill, shown at rest: clear capsule over the label, magnified
 * centre and bent rim (Chromium refraction), hairline specular rim and a glint
 * that follows the cursor. Theme-aware via the shared --p2-glass-* tokens.
 */
export default function LiquidGlassButton({
  children,
  className,
  href,
  type = "button",
  disabled,
  labelColor = "theme",
  active,
  ...rest
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `lg-${uid}`;
  const waveId = `lg-wave-${uid}`;
  // Optical refraction is off: it re-draws a magnified bitmap copy of the label
  // over the real text, which shows up as doubled/garbled lettering. The glass
  // rim, glint and liquid fill still give the button its look.
  const refracts = false as boolean;
  const [map, setMap] = useState<{ href: string; w: number; h: number } | null>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  // Build (and rebuild on resize) the refraction map for this button's size.
  const observeSize = useCallback(
    (el: HTMLElement | null) => {
      if (!el || !refracts) return;
      let last = "";
      const build = () => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        if (!w || !h || `${w}x${h}` === last) return;
        last = `${w}x${h}`;
        const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2);
        setMap({ href: buildGlassMap(w, h, glassOpticsFor(w, h, radius)), w, h });
      };
      const ro = new ResizeObserver(build);
      ro.observe(el);
      return () => ro.disconnect();
    },
    [refracts]
  );

  // The specular glint drifts with the cursor (CSS var, once per frame).
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const x = e.clientX;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      lensRef.current?.style.setProperty("--glass-x", `${((x - r.left) / r.width) * 100}%`);
    });
  };
  const onPointerLeave = (e: PointerEvent<HTMLElement>) => {
    cancelAnimationFrame(frame.current);
    lensRef.current?.style.removeProperty("--glass-x");
    // Drain the liquid back out toward where the pointer left.
    setLiquidOrigin(e);
  };

  // The primary-colour liquid wells up from (and drains toward) the pointer.
  // Coordinates are in px within the liquid layer, which overhangs by LIQUID_BLEED.
  const setLiquidOrigin = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--lg-lx", `${x + LIQUID_BLEED}px`);
    el.style.setProperty("--lg-ly", `${y + LIQUID_BLEED}px`);
    // Just enough radius to reach the farthest corner, so the whole spread is visible.
    const reach = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + LIQUID_BLEED * 2;
    el.style.setProperty("--lg-fill-max", `${Math.ceil(reach)}px`);
  };

  const refraction = refracts && map ? `url(#${filterId}) saturate(150%) brightness(var(--p2-glass-brightness))` : undefined;

  const shared = {
    ref: observeSize,
    className: `${styles.btn} ${className ?? ""}`,
    "data-label": labelColor,
    "data-active": active || undefined,
    // "bare": the site's custom cursor hides over the glass; the native pointer shows.
    onPointerEnter: setLiquidOrigin,
    onPointerMove,
    onPointerLeave,
  };

  // Liquid sits at z-index:-1 inside the (isolated) button: above its
  // background, below the label. Its edge is warped by a turbulence filter so
  // it spreads like liquid rather than as a perfect circle.
  const liquid = (
    <span aria-hidden className={styles.liquid}>
      <svg aria-hidden className={styles.defs}>
        <filter id={waveId} x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="2" seed="5" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <span className={styles.liquidWave} style={{ filter: `url(#${waveId})` }}>
        <span className={styles.liquidFill} />
      </span>
      {/* Unwarped solid layer that settles in once the spread is done, so the
          full state is always 100% filled however the wave filter renders */}
      <span className={styles.liquidSolid} />
    </span>
  );

  // The lens comes after the label so, being positioned, it paints over it —
  // exactly like the navbar lens sitting over a link. Its backdrop includes the
  // liquid, so the colour is magnified and bent at the rim too.
  const glass = (
    <>
      {refracts && map && (
        <svg aria-hidden className={styles.defs}>
          <LiquidGlassFilter id={filterId} href={map.href} width={map.w} height={map.h} />
        </svg>
      )}
      <span
        ref={lensRef}
        aria-hidden
        className={`${s.glassLens} ${styles.lens}`}
        style={refraction ? { backdropFilter: refraction, WebkitBackdropFilter: refraction } : undefined}
      />
    </>
  );

  if (href !== undefined) {
    return (
      <Link
        href={disabled ? "#" : href}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        {...shared}
        {...rest}
      >
        {liquid}
        {children}
        {glass}
      </Link>
    );
  }
  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      aria-pressed={active}
      {...shared}
      {...rest}
    >
      {liquid}
      {children}
      {glass}
    </button>
  );
}
