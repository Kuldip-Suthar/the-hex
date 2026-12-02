"use client";

import { useEffect, useRef } from "react";
import HexLogo from "@/components/HexLogo";
import c from "./IntroCinematic.module.css";

/**
 * First-visit cinematic: neon sunset sky, driving grid horizon, HEX title
 * card, loading bar and rotating tips — about 2.6s, skippable.
 *
 * Whether it plays is decided BEFORE first paint by the inline script in
 * layout.tsx, which sets <html data-intro="play"> on a visitor's first visit
 * (and never for prefers-reduced-motion). This markup is server-rendered but
 * hidden by CSS unless that attribute is present, so there's no flash of the
 * page underneath and no React state involved.
 */
const DURATION = 2600;
const FADE = 650;

export default function IntroCinematic() {
  const done = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;

    let fadeTimer = 0;
    const finish = () => {
      if (done.current) return;
      done.current = true;
      root.dataset.intro = "out";
      fadeTimer = window.setTimeout(() => {
        delete root.dataset.intro;
      }, FADE);
    };

    const playTimer = window.setTimeout(finish, DURATION);
    const onKey = () => finish();
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(playTimer);
      window.clearTimeout(fadeTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const skip = () => {
    const root = document.documentElement;
    if (done.current || root.dataset.intro !== "play") return;
    done.current = true;
    root.dataset.intro = "out";
    window.setTimeout(() => delete root.dataset.intro, FADE);
  };

  return (
    <div className={c.intro} onClick={skip} aria-hidden="true">
      <div className={c.sky} />
      <div className={c.stars} />
      <div className={c.sun} />
      <div className={c.horizonGlow} />
      <div className={c.floor} />

      <div className={c.card}>
        <div className={c.logo}>
          <HexLogo height={88} style={{ color: "#fff" }} />
        </div>
        <div className={c.tagline}>Design · Build · Launch · Grow</div>
        <div className={c.bar}><span /></div>
        <div className={c.tips}>
          <span>Tip: pick a mission to start your project</span>
          <span>Tip: hover the honeycomb to explore services</span>
          <span>Tip: toggle the theme for a little wind</span>
        </div>
      </div>

      <button type="button" className={c.skip} onClick={skip} tabIndex={-1}>
        Skip intro ›
      </button>
    </div>
  );
}
