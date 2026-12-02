"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Trophy, X, Check, ArrowRight } from "lucide-react";
import { missions, type Mission } from "@/data/missions";
import m from "./MissionSelect.module.css";

/**
 * "Choose Your Mission" — game-style project starter.
 * Four mission cards with a neon-sunset art panel, difficulty, timeline and
 * reward. Selecting one opens a cinematic briefing; "Accept Mission" opens
 * the contact form pre-filled for that mission (/contact?mission=<id>).
 */
const noopSubscribe = () => () => {};
const getBody = () => document.body;
const getNoBody = () => null;

export default function MissionSelect() {
  const [open, setOpen] = useState<Mission | null>(null);
  // Portal target: the briefing must sit above the fixed header too.
  const portalTarget = useSyncExternalStore(noopSubscribe, getBody, getNoBody);

  return (
    <section id="missions" className={m.section}>
      <div className={m.head}>
        <span className={m.kicker}>Start here</span>
        <h2 className={m.title}>
          Choose Your <span>Mission</span>
        </h2>
        <p className={m.sub}>Pick the goal that fits you. We&apos;ll brief you on the plan, and you&apos;re one click from kick-off.</p>
      </div>

      <div className={m.grid}>
        {missions.map((ms, i) => {
          const Icon = ms.icon;
          return (
            <motion.button
              key={ms.id}
              type="button"
              className={m.card}
              style={{ "--i": i } as CSSProperties}
              onClick={() => setOpen(ms)}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={m.art} aria-hidden="true">
                <span className={m.sun} />
                <span className={m.grid3d} />
                <span className={m.artIcon}><Icon size={30} strokeWidth={1.6} /></span>
                <span className={m.missionNo}>Mission {String(i + 1).padStart(2, "0")}</span>
              </span>

              <span className={m.body}>
                <span className={m.codename}>{ms.codename}</span>
                <span className={m.cardTitle}>{ms.title}</span>

                <span className={m.stats}>
                  <span className={m.stat}>
                    <span className={m.statLabel}>Difficulty</span>
                    <span className={m.pips} aria-label={`Difficulty ${ms.difficulty} of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => <span key={n} data-on={n <= ms.difficulty || undefined} />)}
                    </span>
                  </span>
                  <span className={m.stat}>
                    <span className={m.statLabel}><Clock size={12} /> Time</span>
                    <span className={m.statVal}>{ms.timeline}</span>
                  </span>
                  <span className={m.stat}>
                    <span className={m.statLabel}><Trophy size={12} /> Reward</span>
                    <span className={m.statVal}>{ms.reward}</span>
                  </span>
                </span>

                <span className={m.select}>Select mission <ArrowRight size={15} /></span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {portalTarget &&
        createPortal(
          <AnimatePresence>{open && <Briefing mission={open} onClose={() => setOpen(null)} />}</AnimatePresence>,
          portalTarget
        )}
    </section>
  );
}

function Briefing({ mission, onClose }: { mission: Mission; onClose: () => void }) {
  const Icon = mission.icon;
  const acceptRef = useRef<HTMLAnchorElement>(null);
  const n = missions.findIndex((x) => x.id === mission.id) + 1;

  useEffect(() => {
    acceptRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      className={m.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className={m.panel}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.92, y: 24, clipPath: "inset(0 0 100% 0 round 22px)" }}
        animate={{ opacity: 1, scale: 1, y: 0, clipPath: "inset(0 0 0% 0 round 22px)" }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className={m.scan} aria-hidden="true" />
        <button type="button" className={m.close} onClick={onClose} aria-label="Close briefing"><X size={18} /></button>

        <div className={m.briefTop}>
          <span className={m.briefIcon}><Icon size={26} strokeWidth={1.6} /></span>
          <div>
            <span className={m.incoming}>Incoming briefing · Mission {String(n).padStart(2, "0")}</span>
            <h3 id="briefing-title" className={m.briefTitle}>{mission.codename}</h3>
            <span className={m.briefSub}>{mission.title}</span>
          </div>
        </div>

        <p className={m.brief}>{mission.brief}</p>

        <span className={m.objHead}>Objectives</span>
        <ul className={m.objectives}>
          {mission.objectives.map((o, i) => (
            <motion.li
              key={o}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 + i * 0.18, duration: 0.35 }}
            >
              <motion.span
                className={m.tick}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 + i * 0.18, type: "spring", stiffness: 500, damping: 22 }}
              >
                <Check size={12} strokeWidth={3} />
              </motion.span>
              {o}
            </motion.li>
          ))}
        </ul>

        <div className={m.briefStats}>
          <div><span>Difficulty</span><strong>{mission.difficulty} / 5</strong></div>
          <div><span>Timeline</span><strong>{mission.timeline}</strong></div>
          <div><span>Reward</span><strong>{mission.reward}</strong></div>
        </div>

        <div className={m.briefActions}>
          <Link ref={acceptRef} href={`/contact?mission=${mission.id}`} className={m.accept}>
            Accept Mission <ArrowRight size={16} />
          </Link>
          <button type="button" className={m.back} onClick={onClose}>Choose another</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
