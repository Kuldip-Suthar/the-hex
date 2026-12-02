"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  useInView,
} from "framer-motion";
import Link from "next/link";
import { Globe, Smartphone, Palette, TrendingUp, Code2, Shield, Check, ArrowRight } from "lucide-react";
import s from "@/app/shared.module.css";
import LiquidGlassButton from "@/app/components/LiquidGlassButton";
import HeroLogoAssemble from "./HeroLogoAssemble";
import l from "./servicesLaptop.module.css";

const SERVICES = [
  {
    number: "01",
    title: "Web Development",
    desc: "Custom, high-performance web applications engineered to scale from first launch to enterprise load.",
    cta: "Explore Web Development",
    glow: "#a07cf8",
    icon: Globe,
    url: "hex.dev/web",
  },
  {
    number: "02",
    title: "Mobile App Development",
    desc: "Pixel-perfect iOS & Android experiences via Flutter and React Native, crafted for speed and scale.",
    cta: "Explore Mobile Development",
    glow: "#ff7a8a",
    icon: Smartphone,
    url: "hex.dev/mobile",
  },
  {
    number: "03",
    title: "UI/UX Design",
    desc: "Award-winning interfaces that convert. Every pixel is considered, every interaction designed to delight.",
    cta: "Explore Design",
    glow: "#8b5cf6",
    icon: Palette,
    url: "hex.dev/design",
  },
  {
    number: "04",
    title: "SEO & Digital Marketing",
    desc: "Data-driven strategies that maximize visibility, generate qualified traffic, and turn clicks into customers.",
    cta: "Explore Growth",
    glow: "#18e0a0",
    icon: TrendingUp,
    url: "hex.dev/growth",
  },
  {
    number: "05",
    title: "Backend Development",
    desc: "Battle-tested systems built with Node.js, Python, and custom architectures to power serious business logic.",
    cta: "Explore Backend",
    glow: "#ffb020",
    icon: Code2,
    url: "hex.dev/backend",
  },
  {
    number: "06",
    title: "Maintenance & Support",
    desc: "24/7 monitoring, rapid response, and proactive care so your platform runs flawlessly around the clock.",
    cta: "Explore Support",
    glow: "#ff7a8a",
    icon: Shield,
    url: "hex.dev/support",
  },
];

const N = SERVICES.length;
// Scroll budget, in viewport heights, after the section pins.
const OPEN_UNITS = 0.3; // lead-in before the first page starts moving
const SPLASH_MS = 2200; // logo assembles (~1.5s) then holds before the first page
const PAGE_UNITS = 0.9; // per page
const TOTAL_UNITS = OPEN_UNITS + N * PAGE_UNITS;
const HOLD = 0.55; // fraction of each page segment the page rests before gliding on

// Builds [input, output] keyframes so each page rests, then glides to the next.
function pageKeyframes() {
  const input: number[] = [0, OPEN_UNITS / TOTAL_UNITS];
  const output: number[] = [0, 0];
  for (let i = 0; i < N - 1; i++) {
    const start = OPEN_UNITS + i * PAGE_UNITS;
    input.push((start + PAGE_UNITS * HOLD) / TOTAL_UNITS, (start + PAGE_UNITS) / TOTAL_UNITS);
    output.push(i, i + 1);
  }
  input.push(1);
  output.push(N - 1);
  return { input, output };
}
const PAGE_KF = pageKeyframes();

export default function ServicesShowcase() {
  const containerRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  // Splash plays once, the first time the stage comes into view: the hero logo
  // assembles on the screen, holds briefly, then gives way to the first page.
  const inView = useInView(stageRef, { once: true, amount: 0.6 });
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setOpened(true), SPLASH_MS);
    return () => window.clearTimeout(t);
  }, [inView]);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.35 });

  const openEnd = OPEN_UNITS / TOTAL_UNITS;
  const pagePos = useTransform(progress, PAGE_KF.input, PAGE_KF.output);
  const pageY = useTransform(pagePos, (v) => `${-v * 100}%`);
  const barScale = useTransform(progress, [openEnd, 1], [0, 1], { clamp: true });

  useMotionValueEvent(pagePos, "change", (v) => {
    const idx = Math.min(N - 1, Math.max(0, Math.round(v)));
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const jumpTo = (i: number) => {
    const el = containerRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const units = OPEN_UNITS + i * PAGE_UNITS + 0.05;
    window.scrollTo({ top: top + units * window.innerHeight, behavior: "smooth" });
  };

  const active = SERVICES[activeIndex];

  return (
    <>
      {/* Section Title (static, above the pinned scroll area) */}
      <div className="relative w-full z-20 pt-20 pb-6 md:pt-32 md:pb-20">
        <div className={s.wrapper} style={{ textAlign: "center", marginLeft: "auto", marginRight: "auto", maxWidth: 640 }}>
          <span className={s.sectionTag}>What We Do</span>
          <h2 className={s.sectionTitle}>
            Services Built to <span className={s.cyanText}>Move You Forward</span>
          </h2>
          <p className={s.sectionSub} style={{ marginLeft: "auto", marginRight: "auto" }}>
            From first line of code to long-term support, explore the full range of services we use to bring ambitious products to life.
          </p>
        </div>
      </div>

      <section
        ref={containerRef}
        id="services"
        className={l.track}
        style={{ height: `${(TOTAL_UNITS + 1) * 100}vh` }}
      >
        <div ref={stageRef} className={l.stage}>
          <div
            className={l.ambient}
            style={{ background: `radial-gradient(ellipse at 60% 55%, color-mix(in srgb, ${active.glow} 22%, transparent) 0%, transparent 65%)` }}
          />

          <div className={l.layout}>
            {/* LEFT: service copy */}
            <div className={l.copy}>
              <AnimatePresence mode="wait">
                {opened && (
                  <motion.div
                    key={active.number}
                    initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className={l.counter} style={{ color: active.glow }}>
                      <span className={l.counterLine} style={{ background: active.glow }} />
                      {active.number} / {String(N).padStart(2, "0")}
                    </div>
                    <h3 className={l.title}>{active.title}</h3>
                    <p className={l.desc}>{active.desc}</p>
                    <LiquidGlassButton href="/services" className={s.btnPrimary} style={{ display: "inline-flex" }}>
                      {active.cta}
                    </LiquidGlassButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* CENTER: laptop */}
            <div className={l.laptopWrap}>
              <motion.div
                className={l.laptopGlow}
                animate={{ opacity: opened ? 1 : 0 }}
                transition={{ duration: 0.8 }}
                style={{ background: `radial-gradient(ellipse, color-mix(in srgb, ${active.glow} 45%, transparent), transparent 70%)` }}
              />
              <motion.div className={l.rig}>
                <div className={l.scene}>
                  <div className={l.lid}>
                    {/* Screen side */}
                    <div className={l.lidFront}>
                      <div className={l.notch} />
                      <div className={l.screen}>
                        <BrowserChrome url={active.url} accent={active.glow} />
                        <div className={l.viewport}>
                          <motion.div className={l.pages} style={{ y: pageY }}>
                            {SERVICES.map((svc, i) => (
                              <div key={svc.number} className={l.page}>
                                <ScreenPage index={i} accent={svc.glow} isActive={opened && activeIndex === i} />
                              </div>
                            ))}
                          </motion.div>
                        </div>
                        <AnimatePresence>
                          {!opened && (
                            <motion.div
                              className={l.splash}
                              exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
                              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            >
                              {inView && <HeroLogoAssemble className={l.splashLogo} />}
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <div className={l.glare} />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* RIGHT: progress nav */}
            <nav className={l.nav} aria-label="Services">
              <div className={l.navRail}>
                <motion.div className={l.navFill} style={{ scaleY: barScale, background: active.glow }} />
              </div>
              {SERVICES.map((svc, i) => (
                <button
                  key={svc.number}
                  type="button"
                  onClick={() => jumpTo(i)}
                  className={`${l.navItem} ${activeIndex === i && opened ? l.navActive : ""}`}
                >
                  <span className={l.navNum}>{svc.number}</span>
                  {svc.title}
                </button>
              ))}
            </nav>
          </div>

          <motion.div className={l.hint} animate={{ opacity: opened ? 0 : 1 }} transition={{ duration: 0.4 }}>
            Scroll to explore
            <span className={l.hintMouse}><span /></span>
          </motion.div>
        </div>
      </section>

      {/* Phones: the pinned laptop is hidden and the services become a
          swipeable row of cards (the next card peeks in to invite a swipe). */}
      <div className={l.mList} role="list" aria-label="Services">
        {SERVICES.map((svc) => {
          const Icon = svc.icon;
          return (
            <Link
              key={svc.number}
              href="/services"
              role="listitem"
              className={l.mCard}
              style={{ "--accent": svc.glow } as React.CSSProperties}
            >
              <span className={l.mCardTop}>
                <span className={l.mIcon}><Icon size={20} /></span>
                <span className={l.mNum}>{svc.number} / {String(N).padStart(2, "0")}</span>
              </span>
              <span className={l.mTitle}>{svc.title}</span>
              <span className={l.mDesc}>{svc.desc}</span>
              <span className={l.mCta}>{svc.cta} <ArrowRight size={15} /></span>
            </Link>
          );
        })}
      </div>
    </>
  );
}

function BrowserChrome({ url, accent }: { url: string; accent: string }) {
  return (
    <div className={l.chrome}>
      <span className={l.dots}><i /><i /><i /></span>
      <span className={l.urlBar}>
        <span className={l.lock} style={{ background: accent }} />
        <AnimatePresence mode="wait">
          <motion.span
            key={url}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {url}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  );
}

/* ---------------- Screen pages ---------------- */

const rise = (isActive: boolean, delay = 0) => ({
  initial: false as const,
  animate: isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
  transition: { duration: 0.5, delay: isActive ? delay : 0, ease: [0.22, 1, 0.36, 1] as const },
});

function ScreenPage({ index, accent, isActive }: { index: number; accent: string; isActive: boolean }) {
  const style = { "--accent": accent } as React.CSSProperties;
  const pages = [WebPage, MobilePage, DesignPage, SeoPage, BackendPage, SupportPage];
  const Page = pages[index];
  return (
    <div className={l.pageInner} style={style}>
      <Page isActive={isActive} />
    </div>
  );
}

type P = { isActive: boolean };

function WebPage({ isActive }: P) {
  return (
    <div className={l.web}>
      <div className={l.webNav}>
        <span className={l.webBrand} />
        <span className={l.webLinks}><i /><i /><i /><i /></span>
        <span className={l.webBtn} />
      </div>
      <div className={l.webHero}>
        <div>
          <motion.div className={l.webH1} {...rise(isActive, 0.05)}>Launch faster.<br />Scale further.</motion.div>
          <motion.div className={l.lines} {...rise(isActive, 0.15)}><i /><i style={{ width: "70%" }} /></motion.div>
          <motion.span className={l.cta} {...rise(isActive, 0.25)}>Get started</motion.span>
        </div>
        <motion.div className={l.scores} {...rise(isActive, 0.3)}>
          {["Perf", "SEO", "A11y"].map((k) => (
            <div key={k} className={l.score}>
              <svg viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" className={l.ringBg} />
                <motion.circle
                  cx="18" cy="18" r="15" className={l.ring}
                  initial={false}
                  animate={{ pathLength: isActive ? 1 : 0 }}
                  transition={{ duration: 1, delay: 0.4 }}
                />
              </svg>
              <b>100</b>
              <small>{k}</small>
            </div>
          ))}
        </motion.div>
      </div>
      <div className={l.webCards}>
        {[0, 1, 2].map((i) => (
          <motion.div key={i} className={l.card} {...rise(isActive, 0.35 + i * 0.08)}>
            <span className={l.cardIcon} />
            <div className={l.lines}><i /><i style={{ width: "60%" }} /></div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function MobilePage({ isActive }: P) {
  return (
    <div className={l.mobile}>
      {[0, 1, 2].map((p) => (
        <motion.div
          key={p}
          className={`${l.phone} ${p === 1 ? l.phoneMain : ""}`}
          initial={false}
          animate={isActive ? { opacity: 1, y: 0, rotate: (p - 1) * 6 } : { opacity: 0, y: 30, rotate: 0 }}
          transition={{ duration: 0.6, delay: isActive ? 0.1 + Math.abs(p - 1) * 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className={l.phoneIsland} />
          <div className={l.phoneHead} />
          {p === 1 ? (
            <>
              <div className={l.balance}><small>Balance</small><b>$12,480</b></div>
              <div className={l.miniBars}>
                {[40, 65, 50, 80, 60, 95, 75].map((h, i) => (
                  <motion.i key={i} initial={false} animate={{ scaleY: isActive ? 1 : 0.1 }} transition={{ delay: 0.4 + i * 0.05 }} style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className={l.listRows}><i /><i /><i /></div>
            </>
          ) : (
            <>
              <div className={l.phoneImg} />
              <div className={l.lines}><i /><i style={{ width: "65%" }} /></div>
              <div className={l.listRows}><i /><i /></div>
            </>
          )}
          <span className={l.phoneTab}><i /><i /><i /><i /></span>
        </motion.div>
      ))}
    </div>
  );
}

function DesignPage({ isActive }: P) {
  return (
    <div className={l.design}>
      <div className={l.layers}>
        {["Frame", "Header", "Hero", "Button", "Card"].map((n, i) => (
          <motion.span key={n} className={i === 3 ? l.layerOn : ""} {...rise(isActive, i * 0.05)}>{n}</motion.span>
        ))}
      </div>
      <div className={l.canvas}>
        <motion.div className={l.artboard} {...rise(isActive, 0.1)}>
          <div className={l.abHead} />
          <div className={l.abHero} />
          <div className={l.abRow}><i /><i /><i /></div>
          <motion.span
            className={l.selection}
            initial={false}
            animate={isActive ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          />
        </motion.div>
        <motion.span
          className={l.cursor}
          initial={false}
          animate={isActive ? { x: 0, y: 0, opacity: 1 } : { x: 60, y: 50, opacity: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg viewBox="0 0 24 24"><path d="M3 2l7 19 3-8 8-3z" /></svg>
          <em>Designer</em>
        </motion.span>
      </div>
      <div className={l.props}>
        <div className={l.swatches}>
          {["#8b5cf6", "#a07cf8", "#ff6b9a", "#111827", "#f5f5f7"].map((c, i) => (
            <motion.i key={c} style={{ background: c }} initial={false} animate={{ scale: isActive ? 1 : 0 }} transition={{ delay: 0.3 + i * 0.06 }} />
          ))}
        </div>
        <div className={l.lines}><i /><i style={{ width: "50%" }} /><i style={{ width: "75%" }} /></div>
      </div>
    </div>
  );
}

function SeoPage({ isActive }: P) {
  return (
    <div className={l.seo}>
      <div className={l.kpis}>
        {[["Organic traffic", "+248%"], ["Keywords top 3", "1,240"], ["Conversions", "+86%"]].map(([k, v], i) => (
          <motion.div key={k} className={l.kpi} {...rise(isActive, i * 0.08)}>
            <small>{k}</small>
            <b>{v}</b>
          </motion.div>
        ))}
      </div>
      <motion.div className={l.chart} {...rise(isActive, 0.2)}>
        <svg viewBox="0 0 300 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="seoFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.35" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d="M0 90 L30 85 L60 80 L90 82 L120 65 L150 60 L180 45 L210 40 L240 25 L270 18 L300 8 L300 100 L0 100Z"
            fill="url(#seoFill)"
            initial={false}
            animate={{ opacity: isActive ? 1 : 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          />
          <motion.path
            d="M0 90 L30 85 L60 80 L90 82 L120 65 L150 60 L180 45 L210 40 L240 25 L270 18 L300 8"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            initial={false}
            animate={{ pathLength: isActive ? 1 : 0 }}
            transition={{ delay: 0.3, duration: 1.1, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>
      <div className={l.ranks}>
        {["web development agency", "custom app developers", "ui ux design studio"].map((q, i) => (
          <motion.div key={q} className={l.rank} {...rise(isActive, 0.4 + i * 0.08)}>
            <span>{q}</span>
            <b>#{i + 1}</b>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const CODE = [
  ["$ ", "npm run deploy --prod"],
  ["✓ ", "Build completed in 4.2s"],
  ["✓ ", "Migrations applied (12)"],
  ["✓ ", "API gateway online · 3 regions"],
  ["→ ", "GET /api/orders 200 · 18ms"],
  ["→ ", "POST /api/checkout 201 · 42ms"],
];

function BackendPage({ isActive }: P) {
  return (
    <div className={l.backend}>
      <div className={l.terminal}>
        {CODE.map(([p, t], i) => (
          <motion.div
            key={t}
            className={l.codeLine}
            initial={false}
            animate={isActive ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
            transition={{ delay: isActive ? 0.15 + i * 0.18 : 0, duration: 0.3 }}
          >
            <span className={l.prompt}>{p}</span>{t}
          </motion.div>
        ))}
        <span className={l.caret} />
      </div>
      <div className={l.stats}>
        {[["Requests/s", "12.4k"], ["p95 latency", "38ms"], ["Error rate", "0.01%"]].map(([k, v], i) => (
          <motion.div key={k} className={l.kpi} {...rise(isActive, 0.5 + i * 0.1)}>
            <small>{k}</small>
            <b>{v}</b>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SupportPage({ isActive }: P) {
  const services = ["Website", "API", "Database", "Payments", "CDN"];
  return (
    <div className={l.support}>
      <motion.div className={l.statusHead} {...rise(isActive, 0.05)}>
        <span className={l.pulse} />
        <div>
          <b>All systems operational</b>
          <small>99.99% uptime · last 90 days</small>
        </div>
      </motion.div>
      {services.map((name, i) => (
        <motion.div key={name} className={l.statusRow} {...rise(isActive, 0.15 + i * 0.07)}>
          <span className={l.statusName}><Check size={10} strokeWidth={3} /> {name}</span>
          <span className={l.uptime}>
            {Array.from({ length: 30 }).map((_, j) => (
              <i key={j} className={(i * 7 + j) % 23 === 0 ? l.blip : ""} />
            ))}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
