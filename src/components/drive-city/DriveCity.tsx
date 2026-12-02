"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, ArrowUp, ArrowDown, ArrowLeft, CornerUpLeft, CornerUpRight, RotateCcw, MousePointer2, Trophy, Flag,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Gamepad2,
} from "lucide-react";
import ServiceWarpTransition from "@/components/service-globe/ServiceWarpTransition";
import type { ServiceGlobeItem } from "@/components/service-globe/types";
import CityScene from "./CityScene";
import { W, H, DISTRICTS, HQ, buildGraph, snap, route, pathLength, dist, type Pt } from "./cityLayout";
import c from "./DriveCity.module.css";

/**
 * Drive Mode — the services page as a little open-world city.
 *
 * Inside the map the cursor becomes a car that drives along the roads toward
 * the pointer (shortest route on the road graph). A GPS sign gives
 * turn-by-turn directions to the nearest district you haven't visited;
 * driving into a district's plaza reveals that service, with Explore → the
 * warp transition into its section. Keyboard (arrows / WASD + Enter) and tap
 * to drive are supported. The animation loop only runs while the car moves.
 */

const SPEED = 430;        // map units per second
const METERS = 0.55;      // map units → "metres" for the GPS
const ARRIVE = 16;        // how close to a plaza counts as "in the district"
const KEY_SPEED = 300;    // map units per second when driving with keys / D-pad

type Dir = [number, number];
const KEY_DIRS: Record<string, Dir> = {
  arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
};

type Gps = { kind: "left" | "right" | "straight" | "uturn" | "arrived" | "done"; text: string; sub: string };

export default function DriveCity({ items }: { items: ServiceGlobeItem[] }) {
  const graph = useMemo(() => buildGraph(), []);
  // node → [neighbour node] for manual (keys / D-pad) driving
  const adj = useMemo(() => {
    const a: number[][] = graph.nodes.map(() => []);
    graph.edges.forEach(([x, y]) => { a[x].push(y); a[y].push(x); });
    return a;
  }, [graph]);
  const byKey = useMemo(() => Object.fromEntries(items.map((i) => [i.key, i])), [items]);

  const svgRef = useRef<SVGSVGElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  // Mutable driving state lives in refs (no re-render per frame).
  const car = useRef({ p: { ...HQ } as Pt, heading: 0 });
  const path = useRef<Pt[]>([]);
  const raf = useRef(0);
  const last = useRef(0);
  const gpsTick = useRef(0);
  const visitedRef = useRef<Set<string>>(new Set());

  const [driving, setDriving] = useState(false);
  const [mouseSteer, setMouseSteer] = useState(true);
  const [pressed, setPressed] = useState<string | null>(null);
  // Directions currently held (keys or D-pad); the last one pressed wins.
  const held = useRef<Dir[]>([]);
  const onScreen = useRef(false);
  // Arrow keys drive only while the pointer is over the map or it has focus,
  // so they still scroll the page everywhere else.
  const hovering = useRef(false);
  const [active, setActive] = useState<string | null>(null);
  // Last district parked in: its card stays open after the car drives off,
  // so the mouse can reach the card's button without the card vanishing.
  const [cardKey, setCardKey] = useState<string | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [gps, setGps] = useState<Gps>({ kind: "straight", text: "Move your mouse into the city", sub: "Your cursor becomes a car — drive to explore our services" });
  const [banner, setBanner] = useState<string | null>(null);
  const [warpItem, setWarpItem] = useState<ServiceGlobeItem | null>(null);
  const [finished, setFinished] = useState(false);

  /* ---------- rendering the car ---------- */
  const paintCar = useCallback(() => {
    const { p, heading } = car.current;
    carRef.current?.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((heading * 180) / Math.PI).toFixed(1)})`);
  }, []);

  /* ---------- GPS: directions to the nearest unvisited district ---------- */
  const updateGps = useCallback(() => {
    const here = car.current.p;
    const inside = DISTRICTS.find((d) => dist(here, d.plaza) < ARRIVE);
    if (inside) {
      setGps((g) => (g.kind === "arrived" && g.text.endsWith(inside.name) ? g : { kind: "arrived", text: `You're in ${inside.name}`, sub: byKey[inside.key]?.title ?? "" }));
      return;
    }
    const left = DISTRICTS.filter((d) => !visitedRef.current.has(d.key));
    if (!left.length) {
      setGps((g) => (g.kind === "done" ? g : { kind: "done", text: "All districts explored!", sub: "You've seen the whole city" }));
      return;
    }
    const from = snap(graph, here);
    let best: { d: (typeof DISTRICTS)[number]; pts: Pt[]; len: number } | null = null;
    for (const d of left) {
      const to = snap(graph, d.plaza);
      const pts = route(graph, from.pt, from.edge, to.pt, to.edge);
      const len = pathLength(pts);
      if (!best || len < best.len) best = { d, pts, len };
    }
    if (!best) return;

    // First real turn along the route, relative to the car's heading.
    const pts = best.pts.filter((p, i, a) => i === 0 || dist(p, a[i - 1]) > 0.5);
    const hx = Math.cos(car.current.heading);
    const hy = Math.sin(car.current.heading);
    let kind: Gps["kind"] = "straight";
    let until = best.len;
    if (pts.length > 1) {
      const d0x = pts[1].x - pts[0].x;
      const d0y = pts[1].y - pts[0].y;
      const l0 = Math.hypot(d0x, d0y) || 1;
      if ((d0x * hx + d0y * hy) / l0 < -0.5) {
        kind = "uturn";
        until = 0;
      } else {
        let acc = 0;
        for (let i = 1; i < pts.length - 1; i++) {
          acc += dist(pts[i - 1], pts[i]);
          const ax = pts[i].x - pts[i - 1].x;
          const ay = pts[i].y - pts[i - 1].y;
          const bx = pts[i + 1].x - pts[i].x;
          const by = pts[i + 1].y - pts[i].y;
          const cross = ax * by - ay * bx;
          if (Math.abs(cross) > 1) {
            kind = cross > 0 ? "right" : "left";
            until = acc;
            break;
          }
        }
      }
    }
    const m = Math.max(10, Math.round((until * METERS) / 10) * 10);
    const verb = { left: `Turn left in ${m} m`, right: `Turn right in ${m} m`, straight: `Go straight for ${m} m`, uturn: "Make a U-turn", arrived: "", done: "" }[kind];
    const name = best.d.name;
    setGps((g) => (g.text === verb && g.sub.endsWith(name) ? g : { kind, text: verb, sub: `→ ${name} · ${byKey[best!.d.key]?.title ?? ""}` }));
  }, [graph, byKey]);

  /* ---------- district enter / leave ---------- */
  const activeRef = useRef<string | null>(null);
  const checkDistrict = useCallback(() => {
    const inside = DISTRICTS.find((d) => dist(car.current.p, d.plaza) < ARRIVE);
    const next = inside?.key ?? null;
    if (next === activeRef.current) return;
    activeRef.current = next;
    setActive(next);
    if (inside && next) {
      setCardKey(next);
      setBanner(`Welcome to ${inside.name}`);
      if (!visitedRef.current.has(next)) {
        visitedRef.current.add(next);
        setVisited([...visitedRef.current]);
        if (visitedRef.current.size === DISTRICTS.length) setFinished(true);
      }
    }
  }, []);

  /* ---------- animation loop (runs only while there's road to drive) ---------- */
  const stepRef = useRef<(t: number) => void>(() => {});
  const tick = useCallback((t: number) => stepRef.current(t), []);
  /**
   * Arcade-style manual driving along the road graph. Holding a direction
   * drives that way along the current road; holding a direction that the
   * current road doesn't go keeps driving to the next junction and turns
   * there if a road leads that way (otherwise the car stops at the junction).
   */
  const manualDrive = useCallback(
    (dt: number, dir: Dir) => {
      let budget = KEY_SPEED * dt;
      for (let guard = 0; budget > 0.01 && guard < 6; guard++) {
        const p = car.current.p;
        const atNode = graph.nodes.findIndex((n) => dist(n, p) < 0.6);
        let toward = -1;
        if (atNode !== -1) {
          let bestDot = 0.7;
          for (const o of adj[atNode]) {
            const n = graph.nodes[o];
            const l = dist(n, p) || 1;
            const dot = ((n.x - p.x) * dir[0] + (n.y - p.y) * dir[1]) / l;
            if (dot > bestDot) { bestDot = dot; toward = o; }
          }
          if (toward === -1) break; // no road that way: wait at the junction
        } else {
          const s = snap(graph, p);
          const [a, b] = graph.edges[s.edge];
          const A = graph.nodes[a];
          const B = graph.nodes[b];
          const l = dist(A, B) || 1;
          const ux = (B.x - A.x) / l;
          const uy = (B.y - A.y) / l;
          const dot = ux * dir[0] + uy * dir[1];
          if (dot > 0.7) toward = b;
          else if (dot < -0.7) toward = a;
          else {
            // perpendicular: carry on to the next junction, then turn
            const along = ux * Math.cos(car.current.heading) + uy * Math.sin(car.current.heading);
            toward = along >= 0 ? b : a;
          }
          car.current.p = { ...s.pt };
        }
        const target = graph.nodes[toward];
        const here = car.current.p;
        const d = dist(here, target);
        const move = Math.min(budget, d);
        if (d > 0.01) {
          car.current.p = { x: here.x + ((target.x - here.x) / d) * move, y: here.y + ((target.y - here.y) / d) * move };
          const want = Math.atan2(target.y - here.y, target.x - here.x);
          let diff = want - car.current.heading;
          diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          car.current.heading += diff * Math.min(1, dt * 16);
        }
        budget -= move;
        if (move === 0) break;
      }
    },
    [graph, adj]
  );

  const step = useCallback(
    (t: number) => {
      const dt = Math.min(0.05, (t - (last.current || t)) / 1000);
      last.current = t;
      const hd = held.current[held.current.length - 1];
      if (hd) {
        path.current = [];
        manualDrive(dt, hd);
      }
      let budget = hd ? 0 : SPEED * dt;
      const pts = path.current;
      while (budget > 0 && pts.length > 1) {
        const a = car.current.p;
        const b = pts[1];
        const d = dist(a, b);
        if (d <= budget) {
          car.current.p = { ...b };
          pts.shift();
          budget -= d;
        } else {
          car.current.p = { x: a.x + ((b.x - a.x) / d) * budget, y: a.y + ((b.y - a.y) / d) * budget };
          budget = 0;
        }
        if (pts.length > 1) {
          const want = Math.atan2(pts[1].y - car.current.p.y, pts[1].x - car.current.p.x);
          let diff = want - car.current.heading;
          diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          car.current.heading += diff * Math.min(1, dt * 14);
        }
      }
      paintCar();
      if (t - gpsTick.current > 140) {
        gpsTick.current = t;
        updateGps();
        checkDistrict();
      }
      if (pts.length > 1 || held.current.length) raf.current = requestAnimationFrame(tick);
      else {
        raf.current = 0;
        last.current = 0;
        updateGps();
        checkDistrict();
      }
    },
    [paintCar, updateGps, checkDistrict, tick, manualDrive]
  );
  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const driveTo = useCallback(
    (target: Pt) => {
      const from = snap(graph, car.current.p);
      const to = snap(graph, target);
      path.current = route(graph, car.current.p, from.edge, to.pt, to.edge);
      if (!raf.current) raf.current = requestAnimationFrame(tick);
    },
    [graph, tick]
  );

  useEffect(() => {
    paintCar();
    return () => cancelAnimationFrame(raf.current);
  }, [paintCar]);

  // Hide the arrival banner after a moment.
  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 2200);
    return () => window.clearTimeout(t);
  }, [banner]);

  /* ---------- input ---------- */
  const toMap = (clientX: number, clientY: number): Pt | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !mouseSteer || held.current.length) return;
    const p = toMap(e.clientX, e.clientY);
    if (p) driveTo(p);
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    const p = toMap(e.clientX, e.clientY);
    if (p) driveTo(p);
  };

  const press = useCallback(
    (dir: Dir, name: string) => {
      if (!held.current.some((h) => h[0] === dir[0] && h[1] === dir[1])) held.current.push(dir);
      setPressed(name);
      if (!raf.current) raf.current = requestAnimationFrame(tick);
    },
    [tick]
  );
  const release = useCallback((dir: Dir) => {
    held.current = held.current.filter((h) => h[0] !== dir[0] || h[1] !== dir[1]);
    if (!held.current.length) setPressed(null);
  }, []);

  // Keyboard driving works whenever the map is mostly on screen — no click needed.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([en]) => { onScreen.current = en.intersectionRatio >= 0.5; }, { threshold: [0, 0.5, 1] });
    io.observe(el);
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const down = (e: KeyboardEvent) => {
      const engaged = hovering.current || !!frameRef.current?.contains(document.activeElement);
      if (!onScreen.current || !engaged || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const dir = KEY_DIRS[k];
      if (dir) {
        e.preventDefault();
        press(dir, k.replace("arrow", ""));
      } else if (e.key === "Enter" && activeRef.current && byKey[activeRef.current] && !typing(e.target)) {
        setWarpItem(byKey[activeRef.current]);
      }
    };
    const up = (e: KeyboardEvent) => {
      const dir = KEY_DIRS[e.key.toLowerCase()];
      if (dir) release(dir);
    };
    const clear = () => { held.current = []; setPressed(null); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      io.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [press, release, byKey]);

  const goDistrict = (key: string) => {
    const d = DISTRICTS.find((x) => x.key === key);
    if (d) driveTo(d.plaza);
    frameRef.current?.focus({ preventScroll: true });
  };

  const handleMidpoint = useCallback(() => {
    if (warpItem) document.getElementById(warpItem.key)?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [warpItem]);
  const handleFinished = useCallback(() => setWarpItem(null), []);

  const activeDistrict = active ? DISTRICTS.find((d) => d.key === active) : null;
  const cardItem = cardKey ? byKey[cardKey] : null;
  const cardDistrict = cardKey ? DISTRICTS.find((d) => d.key === cardKey) : null;
  const GpsIcon = { left: CornerUpLeft, right: CornerUpRight, straight: ArrowUp, uturn: RotateCcw, arrived: Flag, done: Trophy }[gps.kind];

  return (
    <div className={c.root}>
      <div
        ref={frameRef}
        className={c.frame}
        data-driving={(driving && mouseSteer) || undefined}
        role="region"
        aria-label="HEX City drive mode. Hold the arrow keys or WASD, or use the on-screen pad, to drive. Press Enter to explore a district."
        tabIndex={0}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          hovering.current = true;
          setDriving(true);
        }}
        onPointerLeave={() => {
          hovering.current = false;
          setDriving(false);
        }}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
      >
        {/* Map + everything pinned to it. The card sits outside this box so
            on phones it can drop below the map without shifting the pins. */}
        <div className={c.mapArea}>
        <svg ref={svgRef} className={c.map} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <CityScene />

          {/* active district highlight */}
          {activeDistrict && (
            <circle cx={activeDistrict.plaza.x} cy={activeDistrict.plaza.y} r="60" className={c.activeRing} />
          )}

          {/* the player's car */}
          <g ref={carRef} className={c.car}>
            <path d="M14 -6 L70 -34 L70 34 L14 6 Z" className={c.beam} />
            <rect x="-18" y="-10" width="36" height="20" rx="6" className={c.carShadow} transform="translate(2 3)" />
            <rect x="-18" y="-10" width="36" height="20" rx="6" className={c.carBody} />
            <rect x="2" y="-8" width="9" height="16" rx="3" className={c.carGlass} />
            <rect x="-13" y="-8" width="7" height="16" rx="2.5" className={c.carGlass} />
            <rect x="-5" y="-7" width="6" height="14" rx="2" className={c.carRoof} />
            <circle cx="16" cy="-6" r="2" className={c.headlight} />
            <circle cx="16" cy="6" r="2" className={c.headlight} />
            <rect x="-19" y="-8" width="2.5" height="4" rx="1" className={c.taillight} />
            <rect x="-19" y="4" width="2.5" height="4" rx="1" className={c.taillight} />
          </g>
        </svg>

        {/* district pins */}
        {DISTRICTS.map((d) => {
          const item = byKey[d.key];
          if (!item) return null;
          const Icon = item.icon;
          return (
            <div
              key={d.key}
              className={c.pin}
              data-active={active === d.key || undefined}
              data-visited={visited.includes(d.key) || undefined}
              style={{ left: `${(d.plaza.x / W) * 100}%`, top: `${((d.plaza.y - 78) / H) * 100}%` } as CSSProperties}
            >
              <span className={c.pinHead}><Icon size={16} strokeWidth={1.9} /></span>
              <span className={c.pinName}>{d.name}</span>
            </div>
          );
        })}

        {/* ---------- HUD ---------- */}
        <div className={c.gps} data-kind={gps.kind}>
          <span className={c.gpsIcon}>
            {driving || gps.kind !== "straight" || visited.length ? <GpsIcon size={22} /> : <MousePointer2 size={20} />}
          </span>
          <span className={c.gpsText}>
            <strong>{gps.text}</strong>
            <span>{gps.sub}</span>
          </span>
        </div>

        {/* ---------- driving controls ---------- */}
        <div
          className={c.controls}
          onPointerMove={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={c.steerToggle}
            data-on={mouseSteer || undefined}
            onClick={() => setMouseSteer((v) => !v)}
            aria-pressed={mouseSteer}
          >
            {mouseSteer ? <MousePointer2 size={14} /> : <Gamepad2 size={14} />}
            {mouseSteer ? "Mouse steering: On" : "Mouse steering: Off"}
          </button>

          <div className={c.dpad} aria-label="Driving pad">
            {([
              { name: "up", dir: [0, -1], icon: ChevronUp, cls: c.padUp, label: "Drive up" },
              { name: "left", dir: [-1, 0], icon: ChevronLeft, cls: c.padLeft, label: "Drive left" },
              { name: "right", dir: [1, 0], icon: ChevronRight, cls: c.padRight, label: "Drive right" },
              { name: "down", dir: [0, 1], icon: ChevronDown, cls: c.padDown, label: "Drive down" },
            ] as { name: string; dir: Dir; icon: typeof ChevronUp; cls: string; label: string }[]).map((b) => (
              <button
                key={b.name}
                type="button"
                className={`${c.padBtn} ${b.cls}`}
                data-pressed={pressed === b.name || undefined}
                aria-label={b.label}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  press(b.dir, b.name);
                }}
                onPointerUp={() => release(b.dir)}
                onPointerCancel={() => release(b.dir)}
                onLostPointerCapture={() => release(b.dir)}
                onKeyDown={(e) => (e.key === " " || e.key === "Enter") && press(b.dir, b.name)}
                onKeyUp={(e) => (e.key === " " || e.key === "Enter") && release(b.dir)}
                onContextMenu={(e) => e.preventDefault()}
              >
                <b.icon size={22} strokeWidth={2.6} />
              </button>
            ))}
            <span className={c.padCenter} aria-hidden="true" />
          </div>
          <span className={c.keysHint}>
            <ArrowUp size={11} /><ArrowLeft size={11} /><ArrowDown size={11} /><ArrowRight size={11} /> or WASD
          </span>
        </div>

        <div className={c.progress}>
          <span className={c.progressLabel}>Districts</span>
          <span className={c.progressDots}>
            {DISTRICTS.map((d) => <span key={d.key} data-on={visited.includes(d.key) || undefined} />)}
          </span>
          <strong>{visited.length}/{DISTRICTS.length}</strong>
        </div>

        <AnimatePresence>
          {banner && (
            <motion.div
              key={banner}
              className={c.banner}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {banner}
            </motion.div>
          )}
        </AnimatePresence>

        </div>

        {/* service card when parked in a district */}
        <AnimatePresence>
          {cardItem && cardDistrict && (
            <motion.div
              key={cardItem.key}
              className={c.card}
              // Hovering or clicking the card must not steer the car
              onPointerMove={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              // Sit on the opposite side of the map from the district we're in
              data-side={cardDistrict.plaza.x < W / 2 ? "right" : "left"}
              initial={{ opacity: 0, x: cardDistrict.plaza.x < W / 2 ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={c.cardDistrict}>{cardDistrict.name}</span>
              <h3 className={c.cardTitle}>{cardItem.title}</h3>
              <p className={c.cardTag}>{cardItem.tagline}</p>
              <ul className={c.cardList}>
                {cardItem.features.map((f) => {
                  const FIcon = f.icon;
                  return <li key={f.title}><FIcon size={14} /> {f.title}</li>;
                })}
              </ul>
              <button type="button" className={c.explore} onClick={() => setWarpItem(cardItem)}>
                Explore {cardItem.title} <ArrowRight size={15} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* all districts visited */}
        <AnimatePresence>
          {finished && (
            <motion.div
              className={c.finish}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <Trophy size={22} />
              <span>
                <strong>City explorer!</strong> You&apos;ve visited every district.
              </span>
              <Link href="/#missions" className={c.finishLink}>Let&apos;s build yours <ArrowRight size={14} /></Link>
              <button type="button" className={c.finishClose} onClick={() => setFinished(false)} aria-label="Dismiss">×</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* quick-travel buttons (also how touch/keyboard users pick a destination) */}
      <div className={c.legend}>
        {DISTRICTS.map((d) => {
          const item = byKey[d.key];
          if (!item) return null;
          const Icon = item.icon;
          return (
            <button
              key={d.key}
              type="button"
              className={c.legendItem}
              data-active={active === d.key || undefined}
              data-visited={visited.includes(d.key) || undefined}
              onClick={() => goDistrict(d.key)}
            >
              <Icon size={15} /> {d.name}
            </button>
          );
        })}
      </div>

      <ServiceWarpTransition item={warpItem} onMidpoint={handleMidpoint} onFinished={handleFinished} />
    </div>
  );
}
