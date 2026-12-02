"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  motion,
  animate,
  AnimatePresence,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  useVelocity,
  type AnimationPlaybackControls,
} from "framer-motion";
import { ArrowRight, Menu, X, Phone, Mail } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { buildGlassMap, GLASS_OPTICS } from "./liquidGlass";
import LiquidGlassFilter from "./LiquidGlassFilter";
import LiquidGlassButton from "./LiquidGlassButton";
import s from "../shared.module.css";
import HexLogo from "@/components/HexLogo";


const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// Morph between links: the edge facing the new link leads on a snappy spring
// while the trailing edge lags on a soft one, so the lens stretches across both
// links like a liquid drop and then pulls itself in.
const GLASS_LEAD = { type: "spring", stiffness: 520, damping: 34, mass: 0.6 } as const;
const GLASS_TRAIL = { type: "spring", stiffness: 200, damping: 21, mass: 0.9 } as const;
// How far the lens overhangs the link it sits on.
const GLASS_PAD_X = 4;
const GLASS_PAD_Y = 5;
const GLASS_FILTER_ID = "nav-liquid-glass";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [glassVisible, setGlassVisible] = useState(false);
  // One prebuilt refraction map per link (index-aligned with navLinks). Built
  // ahead of the first hover because Chrome takes a few frames to decode a new
  // map image, and swapping maps mid-hover made part of the lens flash blank.
  const [glassMaps, setGlassMaps] = useState<{ href: string; h: number }[] | null>(null);
  const [glassIndex, setGlassIndex] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const glassRef = useRef<HTMLSpanElement>(null);
  const glassSvgRef = useRef<SVGSVGElement>(null);
  // Optical refraction is off for the navbar: it magnifies a bitmap snapshot of
  // the label, which makes the text blurry. The label is scaled with a real
  // transform instead (see .navLink:hover), which stays crisp.
  const refracts = false as boolean;

  // Left/right edges of the lens, animated independently for the morph.
  const glassL = useMotionValue(0);
  const glassR = useMotionValue(0);
  const glassW = useTransform(() => glassR.get() - glassL.get());
  // Squash vertically while travelling, like a stretched droplet.
  const glassCenter = useTransform(() => (glassL.get() + glassR.get()) / 2);
  const glassVelocity = useVelocity(glassCenter);
  const glassSquish = useTransform(glassVelocity, [-1400, 0, 1400], [0.82, 1, 0.82]);
  const glassAnims = useRef<AnimationPlaybackControls[]>([]);

  // Keep the refraction map stretched over the lens while its width animates,
  // otherwise the uncovered part shifts the backdrop by half the filter scale.
  useMotionValueEvent(glassW, "change", (w) =>
    glassSvgRef.current?.querySelectorAll("feImage").forEach((img) => img.setAttribute("width", String(w)))
  );

  const prepareGlassMaps = () => {
    if (!refracts || glassMaps || !navRef.current) return;
    const links = Array.from(navRef.current.querySelectorAll<HTMLElement>("a"));
    setGlassMaps(
      links.map((el) => {
        const w = el.offsetWidth + GLASS_PAD_X * 2;
        const h = el.offsetHeight + GLASS_PAD_Y * 2;
        return { href: buildGlassMap(w, h, GLASS_OPTICS), h };
      })
    );
  };

  const showGlass = (el: HTMLElement, index: number) => {
    prepareGlassMaps();
    setGlassIndex(index);
    const left = el.offsetLeft - GLASS_PAD_X;
    const right = el.offsetLeft + el.offsetWidth + GLASS_PAD_X;

    glassAnims.current.forEach((a) => a.stop());

    // Appearing from hidden: pop in place instead of sliding over from the last link.
    if (!glassVisible || reduceMotion) {
      glassL.jump(left);
      glassR.jump(right);
    } else {
      const movingRight = left + right > glassL.get() + glassR.get();
      const [leadEdge, leadTo, trailEdge, trailTo] = movingRight
        ? [glassR, right, glassL, left]
        : [glassL, left, glassR, right];
      glassAnims.current = [animate(leadEdge, leadTo, GLASS_LEAD), animate(trailEdge, trailTo, GLASS_TRAIL)];
    }
    setGlassVisible(true);
  };
  const hideGlass = () => setGlassVisible(false);

  // Moves the specular highlight with the cursor without re-rendering.
  const trackGlassLight = (e: React.MouseEvent<HTMLElement>) => {
    const el = glassRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--glass-x", `${((e.clientX - r.left) / Math.max(r.width, 1)) * 100}%`);
  };

  return (
    <header className={s.header} onMouseEnter={prepareGlassMaps}>
      <div className={s.headerInner}>
        <Link href="/" className={s.logo}>
          <HexLogo height={42} />
        </Link>

        <nav
          ref={navRef}
          className={s.nav}
          onMouseLeave={hideGlass}
          onMouseMove={trackGlassLight}

          data-refract={refracts || undefined}
        >
          {refracts && glassMaps && (
            <svg ref={glassSvgRef} aria-hidden width="0" height="0" style={{ position: "absolute" }}>
              {glassMaps.map((map, m) => (
                <LiquidGlassFilter key={m} id={`${GLASS_FILTER_ID}-${m}`} href={map.href} width={glassW.get()} height={map.h} />
              ))}
            </svg>
          )}
          <motion.span
            ref={glassRef}
            aria-hidden
            className={`${s.glassLens} ${s.navGlass}`}
            style={{
              x: glassL,
              width: glassW,
              scaleY: reduceMotion ? 1 : glassSquish,
              ...(refracts && glassMaps
                ? {
                    backdropFilter: `url(#${GLASS_FILTER_ID}-${glassIndex}) saturate(150%) brightness(var(--p2-glass-brightness))`,
                    WebkitBackdropFilter: `url(#${GLASS_FILTER_ID}-${glassIndex}) saturate(150%) brightness(var(--p2-glass-brightness))`,
                  }
                : null),
            }}
            initial={false}
            animate={{ opacity: glassVisible ? 1 : 0, scale: glassVisible ? 1 : 0.8 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    scale: { type: "spring", stiffness: 500, damping: 20, mass: 0.6 },
                    opacity: { duration: 0.18, ease: "easeOut" },
                  }
            }
          />
          {navLinks.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${s.navLink} ${pathname === l.href ? s.navLinkActive : ""}`}
              onMouseEnter={(e) => showGlass(e.currentTarget, i)}
              onFocus={(e) => showGlass(e.currentTarget, i)}
              onBlur={hideGlass}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <ThemeToggle className={s.headerThemeToggle} />
          <LiquidGlassButton href="/#missions" className={s.headerCta}>
            Get Started <ArrowRight size={14} />
          </LiquidGlassButton>
          <button className={s.menuBtn} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={s.mobileMenu}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={s.mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <div className={s.mobileThemeRow}>
              <span>Appearance</span>
              <ThemeToggle />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.wrapper}>
        <div className={s.footerGrid}>
          <div className={s.footerBrand}>
            <HexLogo height={48} />
            <p className={s.footerTagline}>
              Building world-class digital experiences for ambitious brands worldwide.
            </p>
          </div>

          <div className={s.footerCol}>
            <h4>Services</h4>
            {["Web Development", "Mobile Apps", "UI/UX Design", "SEO & Marketing", "Maintenance"].map((item) => (
              <Link key={item} href="/services" className={s.footerColLink}>{item}</Link>
            ))}
          </div>

          <div className={s.footerCol}>
            <h4>Company</h4>
            {[
              { label: "About Us", href: "/about" },
              { label: "Portfolio", href: "/portfolio" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link key={item.label} href={item.href} className={s.footerColLink}>{item.label}</Link>
            ))}
          </div>

          <div className={s.footerCol}>
            <h4>Contact Us</h4>
            {["+91 83205 73124", "+91 70418 84160"].map((ph) => (
              <a key={ph} href={`tel:${ph.replace(/\s/g, "")}`} className={s.footerColLink}><Phone size={13} /> {ph}</a>
            ))}
            <a href="mailto:thehex.experts@gmail.com" className={s.footerColLink}><Mail size={13} /> thehex.experts@gmail.com</a>
          </div>
        </div>

        <div className={s.footerBottom}>
          <span>© 2025 Hex Studio. All rights reserved.</span>
          <div className={s.footerBottomLinks}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
