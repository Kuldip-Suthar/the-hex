"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Pause, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { portfolioProjects } from "@/data/portfolioData";
import w from "./ProjectsShowcase.module.css";

/**
 * "Hex Projects" — a mac-style window that plays our real work.
 *
 * The stage is a browser frame that auto-scrolls each project's full-page
 * design top to bottom, then hands over to the next project. Hovering the
 * stage pauses it (and lets you scroll it yourself); the dock at the bottom
 * jumps straight to any project; the side panel tells the story.
 *
 * The scroll is a single CSS transform animation (no per-frame JS) whose
 * distance is measured once per image, and the whole thing pauses while the
 * section is off-screen.
 */

const projects = portfolioProjects.filter((p) => p.pages?.length);
const SPEED = 95; // px of page travel per second
const MIN_S = 10;
const MAX_S = 30;

export default function ProjectsShowcase() {
  const [index, setIndex] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [travel, setTravel] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);

  const project = projects[index];
  const page = project.pages![Math.min(pageIdx, project.pages!.length - 1)];
  const duration = Math.min(MAX_S, Math.max(MIN_S, travel / SPEED));

  const go = useCallback((i: number) => {
    setIndex((i + projects.length) % projects.length);
    setPageIdx(0);
  }, []);

  // Measure how far the page has to travel inside the stage.
  const measure = useCallback(() => {
    const stage = stageRef.current;
    const img = imgWrapRef.current;
    if (!stage || !img) return;
    setTravel(Math.max(0, img.offsetHeight - stage.clientHeight));
  }, []);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Only animate while the window is visible.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // When a page finishes scrolling: next design of the same project, else next project.
  const onScrollEnd = () => {
    if (pageIdx < project.pages!.length - 1) setPageIdx(pageIdx + 1);
    else go(index + 1);
  };

  const running = playing && onScreen && travel > 0;
  const urlSlug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  return (
    <div ref={rootRef} className={w.window}>
      {/* ---------- title bar ---------- */}
      <div className={w.bar}>
        <div className={w.dots}>
          <span className={w.dotRed} />
          <span className={w.dotYellow} />
          <span className={w.dotGreen} />
        </div>
        <div className={w.address}>
          <span className={w.lock} />
          <span className={w.addressText}>
            hex.agency/work/<strong>{urlSlug}</strong>
          </span>
        </div>
        <div className={w.counter}>
          {String(index + 1).padStart(2, "0")}
          <span> / {String(projects.length).padStart(2, "0")}</span>
        </div>
      </div>

      <div className={w.body}>
        {/* ---------- stage: the live page ---------- */}
        <div
          ref={stageRef}
          className={w.stage}
          data-running={running || undefined}
          onMouseEnter={() => setPlaying(false)}
          onMouseLeave={() => setPlaying(true)}
        >
          <div className={w.progress}>
            <span
              key={`${project.id}-${pageIdx}-p`}
              style={{ animationDuration: `${duration}s` } as CSSProperties}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${project.id}-${pageIdx}`}
              className={w.viewport}
              initial={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(6px)" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                ref={imgWrapRef}
                className={w.page}
                style={{ "--travel": `${-travel}px`, animationDuration: `${duration}s` } as CSSProperties}
                onAnimationEnd={onScrollEnd}
              >
                <Image
                  src={page.src}
                  alt={`${project.title} — full page design`}
                  width={1440}
                  height={page.h}
                  sizes="(max-width: 980px) 100vw, 820px"
                  priority={index === 0}
                  onLoad={measure}
                  className={w.pageImg}
                />
              </div>
            </motion.div>
          </AnimatePresence>

          <div className={w.stageHint}>
            {running ? <Pause size={12} /> : <Play size={12} />}
            {running ? "Hover to pause" : "Paused"}
          </div>
        </div>

        {/* ---------- story panel ---------- */}
        <aside className={w.panel}>
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              className={w.panelInner}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={w.tag}>{project.tag}</span>
              <h3 className={w.title}>{project.title}</h3>
              <p className={w.subtitle}>{project.subtitle}</p>
              <p className={w.desc}>{project.desc}</p>

              {project.pages!.length > 1 && (
                <div className={w.versions}>
                  {project.pages!.map((pg, i) => (
                    <button
                      key={pg.src}
                      type="button"
                      className={w.version}
                      data-active={i === pageIdx || undefined}
                      onClick={() => setPageIdx(i)}
                    >
                      {pg.label ?? `Page ${i + 1}`}
                    </button>
                  ))}
                </div>
              )}

              <ul className={w.tech}>
                {project.tech.map((t) => <li key={t}>{t}</li>)}
              </ul>

              <div className={w.actions}>
                <Link href="/portfolio" className={w.caseLink}>
                  View case study <ArrowUpRight size={15} />
                </Link>
                <div className={w.arrows}>
                  <button type="button" aria-label="Previous project" onClick={() => go(index - 1)}><ChevronLeft size={16} /></button>
                  <button type="button" aria-label="Next project" onClick={() => go(index + 1)}><ChevronRight size={16} /></button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>

      {/* ---------- dock ---------- */}
      <div className={w.dockWrap}>
        <div className={w.dock} role="tablist" aria-label="Projects">
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={w.dockItem}
              data-active={i === index || undefined}
              onClick={() => go(i)}
            >
              <span className={w.dockThumb}>
                <Image src={p.image} alt="" width={240} height={150} sizes="120px" />
              </span>
              <span className={w.dockLabel}>{p.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
