"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { portfolioProjects, PortfolioProject } from "@/data/portfolioData";
import PortfolioSpatialHero from "@/components/portfolio/PortfolioSpatialHero";
import ProjectDetailModal from "@/components/portfolio/ProjectDetailModal";
import LiquidGlassButton from "../components/LiquidGlassButton";
import s from "../shared.module.css";
import p from "./portfolio.module.css";

const categories = ["All", ...Array.from(new Set(portfolioProjects.map((p) => p.cat)))];

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function PortfolioPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const filteredProjects =
    activeCategory === "All"
      ? portfolioProjects
      : portfolioProjects.filter((pr) => pr.cat === activeCategory);

  return (
    <>
      {/* --- PAGE HERO --- */}
      <div className={s.pageHero}>
        <div className={s.wrapper}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className={s.pageTag}>Our Flagship Portfolio</span>
            <h1 className={s.pageTitle}>
              Digital Products That <span className={s.pageTitleCyan}>Define Excellence</span>
            </h1>
            <p className={s.pageSubtitle}>
              Explore our proven track record across web, e-commerce, SaaS and enterprise brands. Click any project to inspect case study deliverables and client metrics.
            </p>
          </motion.div>
        </div>
      </div>

      {/* --- CYBER SPATIAL 3D HERO SHOWCASE --- */}
      <section className={s.section} style={{ paddingTop: 0, paddingBottom: 32 }}>
        <div className={s.wrapper}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <PortfolioSpatialHero
              projects={portfolioProjects}
              onSelectProject={(project) => setSelectedProject(project)}
            />
          </motion.div>
        </div>
      </section>

      {/* --- ALL PROJECTS GRID WITH FILTER TABS --- */}
      <section className={s.section}>
        <div className={s.wrapper}>
          {/* Section Subhead */}
          <motion.div
            className={s.sectionHead}
            style={{ textAlign: "center", maxWidth: 600, margin: "0 auto 36px" }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <span className={s.sectionTag}>Case Studies & Works</span>
            <h2 className={s.sectionTitle}>
              Proven Results Across <span className={s.cyanText}>Industries</span>
            </h2>
          </motion.div>

          {/* Category Filter Tabs */}
          <div className={p.filterTabs}>
            {categories.map((cat) => (
              <LiquidGlassButton
                key={cat}
                className={`${p.filterTab} ${activeCategory === cat ? p.filterTabActive : ""}`}
                active={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </LiquidGlassButton>
            ))}
          </div>

          {/* Project Grid with Visual Preview Screenshots */}
          <div className={p.projectGrid}>
            {filteredProjects.map((pr, i) => (
              <motion.div
                key={pr.id}
                className={p.projectCard}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.05}
                whileHover={{ y: -8 }}
                onClick={() => setSelectedProject(pr)}
              >
                {/* Visual Image Preview Window */}
                <div className={p.cardImageWrap}>
                  <div className={p.deviceWindowHeader}>
                    <div className={p.browserDots}>
                      <span className={`${p.browserDot} ${p.dotRed}`} />
                      <span className={`${p.browserDot} ${p.dotYellow}`} />
                      <span className={`${p.browserDot} ${p.dotGreen}`} />
                    </div>
                  </div>
                  <img src={pr.image} alt={pr.title} className={p.cardImage} />
                  <div className={p.cardImageOverlay} />
                </div>

                <div className={p.cardBody}>
                  <div className={p.projectTop}>
                    <span className={p.projectTag}>{pr.tag}</span>
                    <ExternalLink size={16} className={p.projectArrow} />
                  </div>

                  <h3 className={p.projectTitle}>{pr.title}</h3>
                  <p className={p.projectSubtitle}>{pr.subtitle}</p>
                  <p className={p.projectDesc}>{pr.desc}</p>
                </div>

                <div className={p.cardFooter}>
                  <div className={p.projectTech}>
                    {pr.tech.map((t) => (
                      <span key={t} className={p.techChip}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className={p.projectOutcome}>
                    <Sparkles size={14} className={p.sparkleIconCyan} />
                    <span className={p.outcomeLabel}>Impact:</span>
                    <span className={p.outcomeValue}>{pr.outcome}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* --- CTA --- */}
      <section className={s.section}>
        <div className={s.wrapper}>
          <motion.div
            className={s.ctaHighlight}
            style={{ maxWidth: 680, margin: "0 auto" }}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <span className={s.sectionTag}>Your Project Next?</span>
            <h2 className={s.sectionTitle} style={{ marginTop: 16 }}>
              Ready to build your next <span className={s.cyanText}>digital product</span>?
            </h2>
            <p className={s.sectionSub} style={{ margin: "16px auto 36px" }}>
              Join ambitious brands worldwide. Tell us about your goals and let&apos;s build something extraordinary.
            </p>
            <LiquidGlassButton href="/contact" className={s.btnPrimary}>
              Start Your Project <ArrowRight size={16} />
            </LiquidGlassButton>
          </motion.div>
        </div>
      </section>

      {/* --- CASE STUDY DETAIL MODAL --- */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
