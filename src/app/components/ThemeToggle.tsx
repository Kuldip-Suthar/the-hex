"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import c from "./ThemeToggle.module.css";

const STORAGE_KEY = "hex-theme";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
}

// The theme lives on <html data-theme> (set before first paint by the inline
// script in layout.tsx). Read it straight from there so the toggle is correct
// on its very first client render — no "light first, then flip" flicker.
function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const getTheme = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
const getServerTheme = () => null;

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    const commit = () => {
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // localStorage unavailable — theme still applies for this session
      }
    };

    if (reduceMotion) {
      commit();
      return;
    }

    // Wind sweep: the new theme blows in across the page (see globals.css).
    if (typeof document.startViewTransition === "function") {
      root.dataset.themeAnim = "wind";
      const vt = document.startViewTransition(commit);
      vt.finished.finally(() => {
        delete root.dataset.themeAnim;
      });
      return;
    }

    // Fallback for browsers without View Transitions: smooth colour cross-fade.
    root.classList.add("theme-transitioning");
    window.setTimeout(() => root.classList.remove("theme-transitioning"), 320);
    commit();
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={`${c.toggle} ${className}`}
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}

    >
      <Sun size={13} className={`${c.icon} ${c.iconSun} ${!isDark ? c.iconActive : ""}`} />
      <Moon size={13} className={`${c.icon} ${c.iconMoon} ${isDark ? c.iconActive : ""}`} />
      {theme && (
        <motion.span
          className={c.thumb}
          initial={false}
          animate={{ x: isDark ? "100%" : "0%" }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        >
          {isDark ? <Moon size={13} /> : <Sun size={13} />}
        </motion.span>
      )}
    </button>
  );
}
