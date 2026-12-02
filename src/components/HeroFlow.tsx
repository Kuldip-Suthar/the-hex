"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  Lightbulb, Globe, Smartphone, TrendingUp,
  Rocket, MonitorCheck, BadgeCheck, ChartLine, Check,
  type LucideIcon,
} from "lucide-react";
import HexLogo from "./HexLogo";
import f from "./HeroFlow.module.css";

/**
 * Hero motion graphic: "how a client's goal travels through HEX".
 *
 * Left: what clients bring. A spark leaves each goal, is pulled along a curve
 * into the HEX logo (which pulses as it absorbs it), the step chip under the
 * logo cycles Discover → Design → Build → Launch, and a result spark flies out
 * to the matching outcome card on the right, which lights up with a check.
 *
 * Everything is CSS-animated on a fixed 1180×560 stage that is scaled to fit,
 * so path coordinates stay exact at any width. The loop pauses off-screen and
 * is static for prefers-reduced-motion.
 */

const W = 1180;
const H = 560;
const CX = W / 2;
const CY = H / 2;
const IN_END = CX - 150;   // where incoming paths meet the logo
const OUT_START = CX + 150; // where outgoing paths leave it
const LEFT_EDGE = 300;      // right edge of the left cards
const RIGHT_EDGE = 880;     // left edge of the right cards
const CYCLE = 8;            // seconds for one full lane loop
const LANE_GAP = CYCLE / 4; // lanes fire one after another
const START = 1.6;          // wait for the logo entrance to finish

type Lane = { y: number; inIcon: LucideIcon; inLabel: string; inSub: string; outIcon: LucideIcon; outLabel: string; outSub: string };

const lanes: Lane[] = [
  { y: 125, inIcon: Lightbulb,  inLabel: "I have an idea",    inSub: "Startup founder",  outIcon: Rocket,       outLabel: "Product launched",   outSub: "MVP to market" },
  { y: 225, inIcon: Globe,      inLabel: "Need a website",    inSub: "Local business",   outIcon: MonitorCheck, outLabel: "Website live",       outSub: "Fast & responsive" },
  { y: 335, inIcon: Smartphone, inLabel: "Want a mobile app", inSub: "Growing brand",    outIcon: BadgeCheck,   outLabel: "App on the stores",  outSub: "iOS & Android" },
  { y: 435, inIcon: TrendingUp, inLabel: "Grow my business",  inSub: "E-commerce store", outIcon: ChartLine,    outLabel: "More leads & sales", outSub: "SEO & marketing" },
];

const steps = ["Discover", "Design", "Build", "Launch"];

const inPath = (y: number) => `M${LEFT_EDGE} ${y} C ${LEFT_EDGE + 80} ${y}, ${IN_END - 60} ${CY}, ${IN_END} ${CY}`;
const outPath = (y: number) => `M${OUT_START} ${CY} C ${OUT_START + 60} ${CY}, ${RIGHT_EDGE - 80} ${y}, ${RIGHT_EDGE} ${y}`;

export default function HeroFlow() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    // Scale the fixed stage to the viewport.
    const fit = () => el.style.setProperty("--k", String(Math.min(1, (window.innerWidth - 48) / W)));
    fit();
    window.addEventListener("resize", fit);

    // Pause every animation while the hero is off-screen.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "1";
    });
    io.observe(el);

    return () => {
      window.removeEventListener("resize", fit);
      io.disconnect();
    };
  }, []);

  const lane = (i: number) => ({ "--d": `${START + i * LANE_GAP}s`, "--cycle": `${CYCLE}s` }) as CSSProperties;

  return (
    <div ref={rootRef} className={f.root} aria-hidden="true">
      <div className={f.stage} style={{ width: W, height: H, "--cycle": `${CYCLE}s`, "--start": `${START}s`, "--lane-gap": `${LANE_GAP}s` } as CSSProperties}>
        {/* Connection curves */}
        <svg className={f.lines} viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <defs>
            <linearGradient id="hf-in" x1="0" x2="1">
              <stop offset="0" stopColor="var(--p2-text)" stopOpacity="0.05" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="hf-out" x1="0" x2="1">
              <stop offset="0" stopColor="#ff4d6d" stopOpacity="0.55" />
              <stop offset="1" stopColor="var(--p2-text)" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          {lanes.map((l) => (
            <g key={l.y}>
              <path d={inPath(l.y)} stroke="url(#hf-in)" />
              <path d={outPath(l.y)} stroke="url(#hf-out)" />
            </g>
          ))}
        </svg>

        <span className={`${f.caption} ${f.captionLeft}`}>What clients bring</span>
        <span className={`${f.caption} ${f.captionRight}`}>What they leave with</span>

        {lanes.map((l, i) => (
          <div key={l.y} style={lane(i)}>
            {/* Client goal */}
            <div className={`${f.card} ${f.cardIn}`} style={{ left: LEFT_EDGE - 250, top: l.y - 32 }}>
              <span className={f.icon}><l.inIcon size={18} /></span>
              <span className={f.text}>
                <span className={f.label}>{l.inLabel}</span>
                <span className={f.sub}>{l.inSub}</span>
              </span>
            </div>

            {/* Spark pulled into the logo */}
            <span className={`${f.spark} ${f.sparkIn}`} style={{ offsetPath: `path("${inPath(l.y)}")` }} />
            {/* Result spark flying out */}
            <span className={`${f.spark} ${f.sparkOut}`} style={{ offsetPath: `path("${outPath(l.y)}")` }} />

            {/* Delivered result */}
            <div className={`${f.card} ${f.cardOut}`} style={{ left: RIGHT_EDGE, top: l.y - 32 }}>
              <span className={f.icon}><l.outIcon size={18} /></span>
              <span className={f.text}>
                <span className={f.label}>{l.outLabel}</span>
                <span className={f.sub}>{l.outSub}</span>
              </span>
              <span className={f.check}><Check size={12} strokeWidth={3} /></span>
            </div>
          </div>
        ))}

        {/* Logo absorbs each spark */}
        <span className={f.pulse} style={{ left: CX, top: CY }} />

        {/* What HEX is doing right now */}
        <div className={f.status} style={{ left: CX, top: CY + 158 }}>
          <span className={f.statusDot} />
          <span className={f.statusSteps}>
            {steps.map((s, i) => (
              <span key={s} className={f.step} style={{ "--i": i } as CSSProperties}>{s}</span>
            ))}
          </span>
          <span className={f.statusBar}><span /></span>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact phone/tablet version: one lane that cycles through the four stories.
 * Goal appears → spark runs along the connector → result pops in with a check,
 * while the step chip cycles Discover → Design → Build → Launch.
 * Uses the same CSS timing variables as the desktop stage.
 */
const M_CYCLE = 12; // slower on phones: 3s per story so each result can be read

export function HeroFlowMobile() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = "1";
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={f.mobile}
      aria-hidden="true"
      style={{ "--cycle": `${M_CYCLE}s`, "--start": `${START}s`, "--lane-gap": `${M_CYCLE / 4}s` } as CSSProperties}
    >
      {/* Vertical pipeline: goal → HEX → result */}
      <span className={f.mCaption}>What you bring</span>
      <div className={f.mSlot}>
        {lanes.map((l, i) => (
          <div key={l.y} className={`${f.mChip} ${f.mChipIn}`} style={{ "--i": i } as CSSProperties}>
            <span className={f.mIcon}><l.inIcon size={16} /></span>
            <span className={f.mText}>
              <span className={f.mLabel}>{l.inLabel}</span>
              <span className={f.mSub}>{l.inSub}</span>
            </span>
          </div>
        ))}
      </div>

      <div className={f.mLink}><span className={`${f.mSpark} ${f.mSparkIn}`} /></div>

      <div className={f.mHub}>
        <span className={f.mHubMark}><HexLogo height={16} agency={false} /></span>
        <span className={f.mHubSteps}>
          <span className={f.statusDot} />
          <span className={f.statusSteps}>
            {steps.map((s, i) => (
              <span key={s} className={f.step} style={{ "--i": i } as CSSProperties}>{s}</span>
            ))}
          </span>
        </span>
        <span className={`${f.statusBar} ${f.mHubBar}`}><span /></span>
      </div>

      <div className={f.mLink}><span className={`${f.mSpark} ${f.mSparkOut}`} /></div>

      <div className={f.mSlot}>
        {lanes.map((l, i) => (
          <div key={l.y} className={`${f.mChip} ${f.mChipOut}`} style={{ "--i": i } as CSSProperties}>
            <span className={f.mIcon}><l.outIcon size={16} /></span>
            <span className={f.mText}>
              <span className={f.mLabel}>{l.outLabel}</span>
              <span className={f.mSub}>{l.outSub}</span>
            </span>
            <span className={f.mCheck}><Check size={10} strokeWidth={3.5} /></span>
          </div>
        ))}
      </div>
      <span className={f.mCaption}>What you get</span>
    </div>
  );
}
