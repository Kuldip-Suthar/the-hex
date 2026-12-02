"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Phone, Mail, Send, CheckCircle2 } from "lucide-react";
import LiquidGlassButton from "../components/LiquidGlassButton";
import s from "../shared.module.css";
import c from "./contact.module.css";
import { getMission } from "@/data/missions";

const phones = ["+91 83205 73124", "+91 70418 84160"];

const services = ["Web Development", "Mobile App Development", "UI/UX Design", "SEO & Digital Marketing", "Maintenance & Support", "Other"];

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] as const } }),
};

// useSearchParams needs a Suspense boundary for static rendering.
export default function ContactPageRoute() {
  return (
    <Suspense fallback={null}>
      <ContactPage />
    </Suspense>
  );
}

function ContactPage() {
  // Arriving from "Choose Your Mission" (/contact?mission=<id>): pre-fill the
  // service and a starter message for that mission.
  const mission = getMission(useSearchParams().get("mission"));
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    service: mission?.service ?? "",
    budget: "",
    message: mission?.message ?? "",
  });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  // Honeypot: hidden from people, often filled in by spam bots.
  const [website, setWebsite] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setSent(true);
      setForm({ name: "", email: "", company: "", service: "", budget: "", message: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className={s.pageHero}>
        <div className={s.wrapper}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className={s.pageTag}>Let&apos;s Talk</span>
            <h1 className={s.pageTitle}>
              Start Your <span className={s.pageTitleCyan}>Journey</span> With Us
            </h1>
            <p className={s.pageSubtitle}>
              Ready to build something extraordinary? We&apos;re always available to discuss your project. Tell us about your idea and we&apos;ll get back within 24 hours.
            </p>
          </motion.div>
        </div>
      </div>

      <section className={s.section}>
        <div className={s.wrapper}>
          <div className={c.contactGrid}>
            {/* FORM */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              {!sent ? (
                <form className={c.form} onSubmit={handleSubmit}>
                  {mission && (
                    <div className={c.missionBadge}>
                      <span className={c.missionDot} /> Mission accepted: <strong>{mission.codename}</strong>
                    </div>
                  )}
                  <h2 className={c.formTitle}>Send Us a Message</h2>
                  <p className={c.formSub}>Fill out the form and our team will get back to you within 24 hours.</p>

                  <div className={c.formRow}>
                    <div className={c.formGroup}>
                      <label className={c.label}>Full Name *</label>
                      <input className={c.input} type="text" placeholder="John Smith" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className={c.formGroup}>
                      <label className={c.label}>Email Address *</label>
                      <input className={c.input} type="email" placeholder="john@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                  </div>

                  <div className={c.formRow}>
                    <div className={c.formGroup}>
                      <label className={c.label}>Company Name</label>
                      <input className={c.input} type="text" placeholder="Your Company" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
                    </div>
                    <div className={c.formGroup}>
                      <label className={c.label}>Service Interested In</label>
                      <select className={c.input} value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}>
                        <option value="">Select a service…</option>
                        {services.map(sv => <option key={sv}>{sv}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className={c.formGroup}>
                    <label className={c.label}>Estimated Budget</label>
                    <select className={c.input} value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })}>
                      <option value="">Select budget range…</option>
                      {["Under $1,000", "$1,000 – $5,000", "$5,000 – $15,000", "$15,000 – $50,000", "$50,000+"].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>

                  <div className={c.formGroup}>
                    <label className={c.label}>Project Details *</label>
                    <textarea className={c.textarea} placeholder="Tell us about your project, goals, and timeline…" rows={6} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
                  </div>

                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={e => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    style={{ position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 }}
                  />

                  {error && <p className={c.formError} role="alert">{error}</p>}

                  <LiquidGlassButton type="submit" className={s.btnPrimary} disabled={sending} aria-busy={sending}>
                    {sending ? "Sending…" : <>Send Message <Send size={16} /></>}
                  </LiquidGlassButton>
                </form>
              ) : (
                <div className={c.successBox}>
                  <CheckCircle2 size={48} style={{ color: "var(--p2-cyan)" }} />
                  <h3>Message Received!</h3>
                  <p>Thank you for reaching out. Our team will review your project details and get back to you within 24 hours.</p>
                  <LiquidGlassButton className={s.btnOutline} onClick={() => setSent(false)}>
                    Send Another Message
                  </LiquidGlassButton>
                </div>
              )}
            </motion.div>

            {/* INFO */}
            <motion.div className={c.infoCol} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0.12}>
              <div className={c.quickContact}>
                <h3 className={c.infoTitle}>Quick Contact</h3>
                <a href="mailto:thehex.experts@gmail.com" className={c.contactLine}>
                  <div className={c.contactLineIcon}><Mail size={18} /></div>
                  <div>
                    <div className={c.contactLineLbl}>Email Us</div>
                    <div className={c.contactLineVal}>thehex.experts@gmail.com</div>
                  </div>
                </a>
                {phones.map((ph) => (
                  <a key={ph} href={`tel:${ph.replace(/\s/g, "")}`} className={c.contactLine}>
                    <div className={c.contactLineIcon}><Phone size={18} /></div>
                    <div>
                      <div className={c.contactLineLbl}>Call Us</div>
                      <div className={c.contactLineVal}>{ph}</div>
                    </div>
                  </a>
                ))}
              </div>

              <div className={c.responseTime}>
                <div className={c.responseTimeDot} />
                <span>Always available to address your concerns. Average response time: <strong>under 4 hours</strong>.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
