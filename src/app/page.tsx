"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, CheckCircle2, Users, Award, Zap } from "lucide-react";
import ServicesShowcase from "@/components/ServicesShowcase";
import HeroLogoAssemble from "@/components/HeroLogoAssemble";
import HeroFlow, { HeroFlowMobile } from "@/components/HeroFlow";
import ProjectsShowcase from "@/components/ProjectsShowcase";
import MissionSelect from "@/components/missions/MissionSelect";
import LiquidGlassButton from "./components/LiquidGlassButton";
import s from "./shared.module.css";
import h from "./home.module.css";


const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.65, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};


export default function HomePage() {
  const logoHubRef = useRef<HTMLDivElement>(null);

  // Pointer-driven 3D tilt for the logo hub — springs back to center on
  // pointer leave. Disabled on touch/coarse-pointer devices via the
  // hover:hover + pointer:fine media check below (no handlers attached there).
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springTiltX = useSpring(tiltX, { stiffness: 120, damping: 16, mass: 0.4 });
  const springTiltY = useSpring(tiltY, { stiffness: 120, damping: 16, mass: 0.4 });
  const rotateX = useTransform(springTiltY, [-0.5, 0.5], [14, -14]);
  const rotateY = useTransform(springTiltX, [-0.5, 0.5], [-14, 14]);
  const glowX = useTransform(springTiltX, [-0.5, 0.5], [-24, 24]);
  const glowY = useTransform(springTiltY, [-0.5, 0.5], [-24, 24]);

  const handleHubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = logoHubRef.current?.getBoundingClientRect();
    if (!rect) return;
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHubPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <>
      {/* ============ HERO ============ */}
      <section className={h.hero}>
        <motion.div
          className={h.heroVisual}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.15 }}
        >
          <div className={h.heroCenter}>
            <motion.div
              className={h.heroVisualGlow}
              style={{ x: glowX, y: glowY }}
            />
            <div
              ref={logoHubRef}
              className={h.logoHub}
              style={{ perspective: 900 }}
              onPointerMove={handleHubPointerMove}
              onPointerLeave={handleHubPointerLeave}
            >
              <HeroFlow />
              <span className={h.logoRingOuter} />
              <span className={h.logoRingDashed} />
              <span className={h.logoRingInner} />

              {/* Orbiting glow particles tracing the ring paths */}
              <div className={h.logoOrbit1}>
                <span className={h.orbitDot} />
              </div>
              <div className={h.logoOrbit2}>
                <span className={h.orbitDot} />
              </div>
              <div className={h.logoOrbit3}>
                <span className={h.orbitDotSmall} />
              </div>

              <motion.div
                className={h.logoFloat}
                style={{
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                }}
                animate={{
                  y: [0, -10, 0, -5, 0],
                  scale: [1, 1.045, 1, 1.02, 1],
                  rotateZ: [0, 2, 0, -2, 0],
                }}
                transition={{
                  duration: 7,
                  delay: 1.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                  times: [0, 0.25, 0.5, 0.75, 1],
                }}
              >
                <motion.div
                  className={h.logoGlowPulse}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.4, 0.85, 0.4], scale: [0.92, 1.08, 0.92] }}
                  transition={{
                    opacity: { duration: 3.5, delay: 1.5, repeat: Infinity, ease: "easeInOut" },
                    scale: { duration: 3.5, delay: 1.5, repeat: Infinity, ease: "easeInOut" },
                  }}
                />
                <HeroLogoAssemble className={h.heroMockImg} />
              </motion.div>
            </div>

            <HeroFlowMobile />

            <div className={h.heroContent}>
              <motion.h1
                className={h.heroTitle}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.9, ease: [0.22, 1, 0.36, 1] as const }}
              >
                You Bring the Vision.
                <br />
                <span className={s.cyanText}>We Make It Real.</span>
              </motion.h1>

              <motion.p
                className={h.heroSub}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 1.05 }}
              >
                From the first idea to launch day and beyond, HEX designs, builds and
                grows websites, apps and brands that turn your goals into results.
              </motion.p>

              <motion.div
                className={h.heroCtas}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.2 }}
              >
                <LiquidGlassButton href="/contact" className={s.btnPrimary}>
                  Contact Us
                </LiquidGlassButton>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ============ CHOOSE YOUR MISSION ============ */}
      <MissionSelect />

      {/* ============ SERVICES ============ */}
      <ServicesShowcase />

      {/* ============ ABOUT STRIP ============ */}
      <section className={h.aboutStrip}>
        <div className={s.wrapper}>
          <div className={h.aboutStripGrid}>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <span className={s.sectionTag}>About Hex</span>
              <h2 className={`${s.sectionTitle} ${h.aboutTitle}`}>
                Pioneering Innovation,<br />
                <span className={s.cyanText}>Shaping Digital Futures</span>
              </h2>
              <p className={h.aboutText}>
                Founded to make premium digital solutions accessible, Hex Studio has grown
                into a global IT agency trusted by businesses worldwide. We merge cutting-edge
                technology with forward-thinking strategy to craft solutions that move the needle.
              </p>
              <p className={h.aboutText}>
                Our culture celebrates creativity, collaboration, and continuous innovation —
                because we believe the best digital products are born when talented minds work as one.
              </p>
              <div className={h.aboutChecks}>
                {["100% Custom — No Templates", "Agile Development Process", "Post-Launch Support", "Global Delivery"].map((item, i) => (
                  <div key={i} className={h.checkRow}>
                    <CheckCircle2 size={16} className={h.checkIcon} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <LiquidGlassButton href="/about" className={s.btnPrimary} style={{ marginTop: 32, display: "inline-flex" }}>
                Our Story <ArrowRight size={16} />
              </LiquidGlassButton>
            </motion.div>

            <motion.div
              className={h.aboutCards}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.15}
            >
              {[
                { icon: Award, title: "Award-Winning Agency", sub: "Top IT Agency" },
                { icon: Users, title: "50+ Expert Professionals", sub: "Global team of designers & engineers" },
                { icon: Zap, title: "Rapid Delivery", sub: "Agile sprints · On-time every time" },
              ].map((c, i) => (
                <div key={i} className={`${s.glassCard} ${h.aboutCard}`}>
                  <div className={h.aboutCardIcon}>
                    <c.icon size={22} />
                  </div>
                  <div>
                    <div className={h.aboutCardTitle}>{c.title}</div>
                    <div className={h.aboutCardSub}>{c.sub}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>


      {/* ============ MAC WINDOW SECTION ============ */}
      <section className={h.windowSection}>
        <div className={s.wrapper}>
          <div className={h.windowSectionHeader}>
            <motion.h2 
              className={h.windowSectionTitle}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              Results That Speak for <span className={h.windowSectionTitleHighlight}>Themselves</span>
            </motion.h2>
            <motion.p 
              className={h.windowSectionDesc}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Real projects, playing live. Watch each design scroll end to end, hover to pause, or jump between them from the dock.
            </motion.p>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as const }}
          >
            <ProjectsShowcase />
          </motion.div>
        </div>
      </section>

    </>
  );
}
