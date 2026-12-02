"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles, Globe, Rocket, ArrowDown } from "lucide-react";
import s from "@/app/shared.module.css";
import styles from "@/app/about/about.module.css";

export default function AboutDepthHero() {
  const targetRef = useRef<HTMLDivElement>(null);
  
  // Bind scroll progress to 3D Z-axis depth zoom
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });

  // 3D Spatial Z-axis Transformations
  const textZ = useTransform(scrollYProgress, [0, 0.8], [0, 180]);
  const textScale = useTransform(scrollYProgress, [0, 0.8], [1, 1.15]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const bgRingScale = useTransform(scrollYProgress, [0, 1], [1, 2.4]);
  const bgRingRotate = useTransform(scrollYProgress, [0, 1], [0, 45]);
  
  const floatingBadge1Z = useTransform(scrollYProgress, [0, 1], [0, 240]);
  const floatingBadge2Z = useTransform(scrollYProgress, [0, 1], [0, 320]);

  return (
    <div ref={targetRef} className={styles.depthHeroWrapper}>
      {/* 3D Spatial Perspective Stage */}
      <div className={styles.depthStage}>
        {/* Background Neon Spatial Rings */}
        <motion.div
          className={styles.neonSpatialRingOuter}
          style={{ scale: bgRingScale, rotate: bgRingRotate }}
        />
        <motion.div
          className={styles.neonSpatialRingInner}
          style={{ scale: bgRingScale }}
        />

        {/* Floating 3D Motion Badge Left */}
        <motion.div
          className={`${styles.floatingSpatialBadge} ${styles.badgeLeft}`}
          style={{ zIndex: 5, transform: `translateZ(${floatingBadge1Z}px)` }}
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Rocket size={16} className={styles.cyanIcon} />
          <div>
            <strong>Idea to Launch</strong>
            <span>Full-cycle product builds</span>
          </div>
        </motion.div>

        {/* Floating 3D Motion Badge Right */}
        <motion.div
          className={`${styles.floatingSpatialBadge} ${styles.badgeRight}`}
          style={{ zIndex: 5, transform: `translateZ(${floatingBadge2Z}px)` }}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Globe size={16} className={styles.cyanIcon} />
          <div>
            <strong>Global Clients</strong>
            <span>Serving brands worldwide</span>
          </div>
        </motion.div>

        {/* 3D Zooming Content Layer */}
        <motion.div
          className={styles.depthContentBox}
          style={{
            scale: textScale,
            opacity: textOpacity,
            transform: `translateZ(${textZ}px)`,
          }}
        >
          <div className={styles.heroTagBadge}>
            <Sparkles size={14} /> Pioneering Innovation & Excellence
          </div>

          <h1 className={styles.depthHeroTitle}>
            Shaping Tomorrow&apos;s <span className={s.pageTitleCyan}>Digital Solutions</span>
          </h1>

          <p className={styles.depthHeroSubtitle}>
            Embark on a journey through our rich narrative. We craft connections, build dreams, and passionately explore limitless digital engineering horizons across the globe.
          </p>

          <div className={styles.scrollDownIndicator}>
            <span>Scroll to Zoom into Depth</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            >
              <ArrowDown size={16} className={styles.cyanIcon} />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
