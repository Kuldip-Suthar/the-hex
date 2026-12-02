"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, CheckCircle2, ArrowRight, Quote } from "lucide-react";
import { PortfolioProject } from "@/data/portfolioData";
import s from "@/app/shared.module.css";
import p from "@/app/portfolio/portfolio.module.css";
import LiquidGlassButton from "@/app/components/LiquidGlassButton";

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export default function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  if (!project) return null;

  return (
    <AnimatePresence>
      <div className={p.modalOverlay} onClick={onClose}>
        <motion.div
          className={p.modalContainer}
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Top Bar / Close Button (Pinned at top of card) */}
          <div className={p.modalTopBar}>
            <div className={p.modalBadge}>
              <span>{project.cat}</span>
              <span className={p.modalDot} />
              <span>{project.tag}</span>
            </div>
            <button type="button" className={p.closeBtn} onClick={onClose} aria-label="Close modal">
              <X size={18} />
            </button>
          </div>

          {/* Internal Scroll Body (Scrollbar stays INSIDE the card) */}
          <div className={p.modalScrollBody}>
            {/* Screenshot Hero Window inside Modal */}
            <div className={p.modalImagePreviewWindow}>
              <div className={p.deviceWindowHeader}>
                <div className={p.browserDots}>
                  <span className={`${p.browserDot} ${p.dotRed}`} />
                  <span className={`${p.browserDot} ${p.dotYellow}`} />
                  <span className={`${p.browserDot} ${p.dotGreen}`} />
                </div>
                <div className={p.browserAddressBar}>https://hexstudio.com/case-study/{project.id}</div>
              </div>
              <img src={project.image} alt={project.title} className={p.modalImagePreview} />
            </div>

            {/* Header Title & Subtitle */}
            <h2 className={p.modalTitle}>{project.title}</h2>
            <p className={p.modalSubtitle}>{project.subtitle}</p>

            {/* Outcome Banner */}
            <div className={p.modalOutcomeBanner}>
              <Sparkles size={18} className={p.sparkleIconCyan} />
              <div>
                <span className={p.modalOutcomeLabel}>Key Impact / Outcome</span>
                <strong className={p.modalOutcomeText}>{project.outcome}</strong>
              </div>
            </div>

            {/* Description */}
            <p className={p.modalDesc}>{project.desc}</p>

            {/* Key Contributions */}
            {project.contributions && project.contributions.length > 0 && (
              <div className={p.modalContributionsSection}>
                <h3 className={p.modalSectionHeading}>Our Deliverables & Contributions:</h3>
                <ul className={p.modalContributionsList}>
                  {project.contributions.map((c, i) => (
                    <li key={i}>
                      <CheckCircle2 size={16} className={p.sparkleIconCyan} />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tech Stack */}
            <div className={p.modalTechSection}>
              <h3 className={p.modalSectionHeading}>Technologies Used:</h3>
              <div className={p.modalTechRow}>
                {project.tech.map((t) => (
                  <span key={t} className={p.modalTechChip}>
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Client Quote if available */}
            {project.clientQuote && (
              <div className={p.modalQuoteBox}>
                <Quote size={20} className={p.sparkleIconCyan} style={{ marginBottom: 8 }} />
                <p className={p.modalQuoteText}>&ldquo;{project.clientQuote.text}&rdquo;</p>
                <div className={p.modalQuoteAuthor}>
                  <strong>{project.clientQuote.author}</strong> — {project.clientQuote.role}
                </div>
              </div>
            )}

            {/* Footer CTA */}
            <div className={p.modalFooter}>
              <LiquidGlassButton href={`/contact?project=${project.id}`} className={s.btnPrimary} onClick={onClose}>
                Start Similar Project <ArrowRight size={16} />
              </LiquidGlassButton>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
