"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Users, CheckCircle2, Zap } from "lucide-react";
import { coreValues } from "@/data/aboutData";
import styles from "@/app/about/about.module.css";

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function CoreValuesDepthStack() {
  return (
    <div className={styles.coreValuesStage}>
      <div className={styles.coreValuesGrid}>
        {coreValues.map((val, i) => (
          <motion.div
            key={val.id}
            className={styles.valueDepthCard}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={i * 0.08}
            whileHover={{
              y: -10,
              scale: 1.02,
              rotateX: 4,
              rotateY: -4,
              transition: { duration: 0.3, ease: "easeOut" },
            }}
          >
            {/* Card Index Badge */}
            <div className={styles.valueCardHeader}>
              <span className={styles.valueIndexNum}>{val.num}</span>
              <div className={styles.valueIconWrap}>
                {val.id === "innovation" && <Sparkles size={20} />}
                {val.id === "collaboration" && <Users size={20} />}
                {val.id === "quality" && <CheckCircle2 size={20} />}
                {val.id === "adaptability" && <Zap size={20} />}
              </div>
            </div>

            <h3 className={styles.valueTitle}>{val.title}</h3>
            <p className={styles.valueDesc}>{val.desc}</p>

            <div className={styles.valueBottomGlow} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
