"use client";

import { motion } from "framer-motion";
import {
  Rocket,
  Award,
  ShieldCheck,
  Globe,
  ArrowRight,
  Target,
  Compass,
  Sparkles,
} from "lucide-react";
import {
  companyStats,
  techSkills,
  missionVision,
} from "@/data/aboutData";
import AboutDepthHero from "@/components/about/AboutDepthHero";
import CoreValuesDepthStack from "@/components/about/CoreValuesDepthStack";
import LiquidGlassButton from "../components/LiquidGlassButton";
import s from "../shared.module.css";
import p from "./about.module.css";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function AboutPage() {
  return (
    <>
      {/* --- 3D SCROLL DEPTH HERO --- */}
      <AboutDepthHero />

      {/* --- STATS STRIP --- */}
      <section style={{ position: "relative", zIndex: 30, paddingBottom: 60 }}>
        <div className={s.wrapper}>
          <div className={p.statsStripGrid}>
            {companyStats.map((st) => (
              <div key={st.label} className={p.statItem}>
                <div className={p.statIconWrap}>
                  {st.icon === "Rocket" && <Rocket size={24} />}
                  {st.icon === "Award" && <Award size={24} />}
                  {st.icon === "ShieldCheck" && <ShieldCheck size={24} />}
                  {st.icon === "Globe" && <Globe size={24} />}
                </div>
                <div>
                  <div className={p.statVal}>{st.val}</div>
                  <div className={p.statLabel}>{st.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- MISSION & VISION SECTION --- */}
      <section className={s.section}>
        <div className={s.wrapper}>
          <motion.div
            className={s.sectionHead}
            style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 48px" }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <span className={s.sectionTag}>Our Core Purpose</span>
            <h2 className={s.sectionTitle}>
              Driven by Impact, Guided by <span className={s.cyanText}>Vision</span>
            </h2>
          </motion.div>

          <div className={p.missionVisionGrid}>
            {/* Mission Card */}
            <motion.div
              className={p.missionCard}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
            >
              <div>
                <span className={p.missionTag}>
                  <Target size={13} /> Our Mission
                </span>
                <h3 className={p.missionTitle}>Democratizing Enterprise Digital Engineering</h3>
                <p className={p.missionDesc}>{missionVision.mission}</p>
              </div>
            </motion.div>

            {/* Vision Card */}
            <motion.div
              className={p.missionCard}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.1}
              whileHover={{ y: -6 }}
            >
              <div>
                <span className={p.missionTag}>
                  <Compass size={13} /> Our Vision & Goals
                </span>
                <h3 className={p.missionTitle}>Transforming Domains Through Intelligent Tech</h3>
                <p className={p.missionDesc}>{missionVision.vision}</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- CORE VALUES 3D STACK SECTION --- */}
      <section className={s.section} style={{ background: "var(--p2-surface2)" }}>
        <div className={s.wrapper}>
          <motion.div
            className={s.sectionHead}
            style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 48px" }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <span className={s.sectionTag}>What Defines Us</span>
            <h2 className={s.sectionTitle}>
              Our Pillars of <span className={s.cyanText}>Excellence</span>
            </h2>
            <p className={s.sectionSub}>
              Our values center around innovation, inclusivity, and technical mastery, fostering a culture that celebrates creativity.
            </p>
          </motion.div>

          <CoreValuesDepthStack />
        </div>
      </section>

      {/* --- TECHNOLOGY INDEX PROFICIENCY BARS --- */}
      <section className={p.techIndexSection}>
        <div className={s.wrapper}>
          <motion.div
            className={s.sectionHead}
            style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 48px" }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <span className={s.sectionTag}>Technology Index</span>
            <h2 className={s.sectionTitle}>
              Improve & Innovate with <span className={s.cyanText}>Tech Trends</span>
            </h2>
            <p className={s.sectionSub}>
              Leverage cutting-edge technologies to drive innovation, improve efficiency, and fuel sustainable growth.
            </p>
          </motion.div>

          <div className={p.techGrid}>
            {techSkills.map((sk, i) => (
              <motion.div
                key={sk.name}
                className={p.techCard}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.06}
              >
                <div className={p.techTop}>
                  <span className={p.techName}>{sk.name}</span>
                  <span className={p.techPercent}>{sk.percent}%</span>
                </div>
                <span className={p.techCategory}>{sk.category}</span>
                <div className={p.progressTrack}>
                  <motion.div
                    className={p.progressBarFill}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${sk.percent}%` }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* --- HEX DIARIES / CULTURE --- */}
      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrapper}>
          <motion.div
            className={p.cultureContainer}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <Sparkles size={28} className={p.cyanIcon} style={{ margin: "0 auto 12px" }} />
            <h2 className={p.cultureTitle}>Hex Diaries — Life Beyond Code</h2>
            <p className={p.cultureSub}>
              Revealing the vibrant culture, hackathons, team retreats, continuous learning, and creative energy behind our global engineering powerhouses.
            </p>

            <div className={p.culturePillsRow}>
              <span className={p.culturePill}>🚀 Global Hackathons</span>
              <span className={p.culturePill}>💡 R&D Innovation Labs</span>
              <span className={p.culturePill}>🌐 Multi-Cultural Teams</span>
              <span className={p.culturePill}>⚡ Continuous Learning</span>
              <span className={p.culturePill}>🎉 Annual Retreats</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className={s.section} style={{ background: "var(--p2-surface2)" }}>
        <div className={s.wrapper}>
          <motion.div
            className={s.ctaHighlight}
            style={{ maxWidth: 680, margin: "0 auto" }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <span className={s.sectionTag}>Let&apos;s Build Together</span>
            <h2 className={s.sectionTitle} style={{ marginTop: 16 }}>
              Ready to transform your <span className={s.cyanText}>digital vision</span>?
            </h2>
            <p className={s.sectionSub} style={{ margin: "16px auto 36px" }}>
              Partner with our global engineering team to craft high-impact web, mobile, and AI solutions.
            </p>
            <LiquidGlassButton href="/contact" className={s.btnPrimary}>
              Start Your Project <ArrowRight size={16} />
            </LiquidGlassButton>
          </motion.div>
        </div>
      </section>
    </>
  );
}
