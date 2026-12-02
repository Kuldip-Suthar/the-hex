"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { PortfolioProject } from "@/data/portfolioData";
import s from "@/app/shared.module.css";
import styles from "@/app/portfolio/portfolio.module.css";
import LiquidGlassButton from "@/app/components/LiquidGlassButton";

interface PortfolioSpatialHeroProps {
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
}

export default function PortfolioSpatialHero({ projects, onSelectProject }: PortfolioSpatialHeroProps) {
  const featured = projects.filter((p) => p.featured);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Mouse tilt variables for 3D perspective
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const activeProject = featured[activeIndex] || featured[0];

  const nextProject = () => {
    setDirection("next");
    setActiveIndex((prev) => (prev + 1) % featured.length);
  };

  const prevProject = () => {
    setDirection("prev");
    setActiveIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        setTilt({ x: 0, y: 0 });
        return;
      }
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const tiltX = (e.clientY - centerY) / 35; // max ±8 deg
      const tiltY = (e.clientX - centerX) / -35;
      setTilt({ x: tiltX, y: tiltY });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // FULL SHOWCASE SECTION 3D PAGE-FLIP VARIANTS
  const spreadFlipVariants = {
    initial: (dir: "next" | "prev") => ({
      rotateY: dir === "next" ? 65 : -65,
      opacity: 0,
      scale: 0.95,
      transformOrigin: dir === "next" ? "left center" : "right center",
    }),
    animate: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
    exit: (dir: "next" | "prev") => ({
      rotateY: dir === "next" ? -65 : 65,
      opacity: 0,
      scale: 0.95,
      transition: {
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  return (
    <div ref={containerRef} className={styles.spatialHeroWrapper}>
      {/* Ambient Radial Glow */}
      <div className={styles.spatialHeroGlow} />

      <div
        className={styles.masterPerspectiveStage}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* UNIFIED 3D OPEN TEXTBOOK SPREAD CONTAINER */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={activeProject.id}
            custom={direction}
            variants={spreadFlipVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={styles.bookSpreadMaster}
            onClick={() => onSelectProject(activeProject)}
          >
            {/* Book Spine Crease & Shadow in Center */}
            <div className={styles.spreadCenterSpine}>
              <div className={styles.spineCreaseLine} />
              <div className={styles.spineGradientShadow} />
            </div>

            {/* Stacked Pages Edge Texture */}
            <div className={styles.bookStackEdge} />

            {/* LEFT PAGE: Project Details */}
            <div className={styles.spreadLeftPage}>
              <div className={styles.spatialBadgeRow}>
                <span className={styles.spatialCategoryBadge}>
                  <BookOpen size={13} /> Case Study #{activeIndex + 1}
                </span>
                <span className={styles.spatialTagBadge}>{activeProject.tag}</span>
              </div>

              <h2 className={styles.spatialTitle}>{activeProject.title}</h2>
              <p className={styles.spatialSubtitle}>{activeProject.subtitle}</p>
              <p className={styles.spatialDesc}>{activeProject.desc}</p>

              {/* Key Impact Metric Box */}
              <div className={styles.spatialImpactBox}>
                <Sparkles size={16} className={styles.spatialSparkleIcon} />
                <div>
                  <span className={styles.spatialImpactLabel}>Key Impact / Outcome</span>
                  <strong className={styles.spatialImpactVal}>{activeProject.outcome}</strong>
                </div>
              </div>

              {/* Tech Chips */}
              <div className={styles.spatialTechRow}>
                {activeProject.tech.map((t) => (
                  <span key={t} className={styles.spatialTechChip}>
                    {t}
                  </span>
                ))}
              </div>

              {/* Action & Page Turn Buttons */}
              <div className={styles.spatialCtaRow} onClick={(e) => e.stopPropagation()}>
                <LiquidGlassButton className={s.btnPrimary} onClick={() => onSelectProject(activeProject)}>
                  Explore Case Study <ArrowRight size={16} />
                </LiquidGlassButton>

                <div className={styles.spatialArrowNav}>
                  <button
                    type="button"
                    className={styles.spatialNavBtn}
                    onClick={prevProject}
                    aria-label="Previous Page"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className={styles.pageIndicator}>
                    0{activeIndex + 1} / 0{featured.length}
                  </span>
                  <button
                    type="button"
                    className={styles.spatialNavBtn}
                    onClick={nextProject}
                    aria-label="Next Page"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT PAGE: Seamless Edge-to-Edge Project Visual */}
            <div className={styles.spreadRightPage}>
              <div className={styles.rightPageGlowMesh} />
              
              <div className={styles.seamlessImageWrap}>
                <img
                  src={activeProject.image}
                  alt={activeProject.title}
                  className={styles.seamlessImage}
                />
              </div>

              {/* Corner Page Curl Accent */}
              <div className={styles.pageCornerCurl}>
                <span className={styles.cornerCurlTriangle} />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* BOTTOM THUMBNAIL DECK SWITCHER */}
      <div className={styles.spatialDeckRow}>
        {featured.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={item.id}
              className={`${styles.deckThumbCard} ${isActive ? styles.deckThumbActive : ""}`}
              onClick={() => {
                setDirection(index > activeIndex ? "next" : "prev");
                setActiveIndex(index);
              }}
            >
              <div className={styles.deckThumbImgWrap}>
                <img src={item.image} alt={item.title} className={styles.deckThumbImg} />
              </div>
              <div className={styles.deckThumbMeta}>
                <span className={styles.deckThumbTitle}>{item.title}</span>
                <span className={styles.deckThumbTag}>{item.tag}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
