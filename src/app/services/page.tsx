"use client";

import { motion } from "framer-motion";
import {
  Globe, Smartphone, Palette, TrendingUp, Users2, Wrench,
  ArrowRight, Zap, Clock, Star, ShieldCheck, Award, Target, Sparkles, CheckCircle2, Cpu,
  MonitorSmartphone, Layers, MousePointerClick, ShoppingCart, FileCog, SearchCheck,
  Component, SlidersHorizontal, Wand2, Fingerprint, Smartphone as PhoneIcon, ScanEye, PenTool,
  Rocket, MessageSquareCode, DollarSign, Radio, ScaleIcon,
  RefreshCcw, Bug, DatabaseBackup, FileEdit,
  Search, Megaphone, Share2, Newspaper, Speech, Palette as PaletteIcon2, ChartBar,
} from "lucide-react";
import s from "../shared.module.css";
import p from "./services.module.css";
import DriveCity from "@/components/drive-city/DriveCity";
import LiquidGlassButton from "../components/LiquidGlassButton";
import { buildServiceGlobeItems } from "@/components/service-globe/serviceGlobeData";

const services = [
  {
    key: "web",
    icon: Globe,
    title: "Web Development",
    tagline: "Digital experiences that connect and convert",
    desc: "At Hex, we don't just build websites — we craft digital experiences that connect with your audience and drive real business growth. Whether you're launching a new business or enhancing an existing one, our web development services are tailored to fit your unique needs.",
    color: "#8b5cf6",
    highlights: ["Custom Architecture", "High Performance", "E-commerce Ready", "SEO Optimized"],
    features: [
      { icon: MonitorSmartphone, title: "Custom Website Development", desc: "We create fully customized websites that align with your brand, vision, and business goals. No templates, no limits — just unique, high-performing websites." },
      { icon: Smartphone, title: "Responsive & Mobile-Optimized Designs", desc: "In today's mobile-first world, we ensure your website looks and works beautifully on any device — whether it's a phone, tablet, or desktop." },
      { icon: MousePointerClick, title: "User-Centric Experience", desc: "We focus on crafting intuitive and engaging user interfaces (UI) to provide visitors with seamless navigation and enhance overall user experience (UX)." },
      { icon: ShoppingCart, title: "E-commerce Solutions", desc: "Whether you're starting an online store or scaling an existing one, our e-commerce solutions are designed to drive conversions and sales with secure, fast, easy-to-manage platforms." },
      { icon: FileCog, title: "Content Management Systems", desc: "Manage your website with ease. We integrate user-friendly CMS platforms like WordPress, Joomla, and Drupal to let you update your content whenever you need." },
      { icon: SearchCheck, title: "SEO-Optimized Web Development", desc: "We build websites that are not just visually appealing but also optimized for search engines to help you rank higher and be found online." },
    ],
    why: [
      { icon: Award, title: "Expert Developers", desc: "Our team consists of highly skilled and experienced web developers who stay ahead of the curve with the latest technologies." },
      { icon: Zap, title: "Fast and Secure", desc: "We deliver fast-loading, secure websites to ensure an optimal experience for your users and protect your data." },
      { icon: Target, title: "Tailored Solutions", desc: "We understand your business goals and tailor every web development project to match your specific needs, ensuring the end result is exactly what you envision." },
      { icon: ShieldCheck, title: "Ongoing Support", desc: "Our job doesn't end once your site is live. We provide continuous support and maintenance to ensure your website stays up-to-date and runs smoothly." },
    ],
  },
  {
    key: "mobile",
    icon: Smartphone,
    title: "Mobile App Development",
    tagline: "Your business, just a tap away",
    desc: "In today's mobile-first world, your business needs to be just a tap away. At Hex, we specialize in creating innovative, user-friendly mobile applications that help businesses connect with their customers and elevate their digital presence.",
    color: "#ff4d6d",
    highlights: ["iOS & Android Native", "React Native & Flutter", "App Store Optimization", "Enterprise Scale"],
    features: [
      { icon: Component, title: "Custom Mobile App Development", desc: "We craft tailor-made mobile applications designed to meet your business needs and offer unique user experiences — for iOS, Android, or both, with cross-platform solutions." },
      { icon: Layers, title: "Native & Cross-Platform Apps", desc: "We build both native apps (iOS/Android) and cross-platform apps (React Native, Flutter) to ensure high performance across all devices while maintaining consistency." },
      { icon: PenTool, title: "App UI/UX Design", desc: "We design mobile apps that are not only functional but also visually stunning — intuitive, engaging interfaces that keep users coming back." },
      { icon: ScaleIcon, title: "Enterprise Mobile Solutions", desc: "We develop scalable, secure enterprise apps that integrate seamlessly with your internal systems, streamlining operations and boosting productivity." },
      { icon: RefreshCcw, title: "App Maintenance & Updates", desc: "Launching the app is just the beginning. We offer ongoing maintenance, feature updates, and performance optimization as your business grows." },
      { icon: Rocket, title: "App Store Optimization (ASO)", desc: "We implement strategies to enhance your app's visibility and ranking on Google Play and the App Store, driving more downloads and engagement." },
    ],
    why: [
      { icon: Cpu, title: "Expert Mobile Developers", desc: "Our team keeps up with the latest trends and technologies, ensuring your app is future-ready and highly competitive." },
      { icon: Users2, title: "Client-Centered Approach", desc: "We work closely with you to understand your goals, ensuring every aspect of the app aligns with your vision and delivers measurable results." },
      { icon: Clock, title: "On-Time Delivery", desc: "We respect deadlines and ensure your app is launched on time, without compromising on quality." },
      { icon: ShieldCheck, title: "Security-First Development", desc: "We prioritize security in every app we develop, keeping sensitive user data and business information protected at all times." },
    ],
  },
  {
    key: "uiux",
    icon: Palette,
    title: "UI/UX Design",
    tagline: "Interfaces that captivate and convert",
    desc: "A great design is about more than aesthetics — it's about creating meaningful interactions while showcasing your unique brand identity. We combine UI/UX design expertise with branding strategies to ensure your digital products captivate users and reinforce your business identity.",
    color: "#8b5cf6",
    highlights: ["Figma & Adobe XD", "User Research", "Wireframing", "Brand Identity"],
    features: [
      { icon: ScanEye, title: "User Research & Analysis", desc: "Gain a deep understanding of your audience to design experiences that resonate." },
      { icon: SlidersHorizontal, title: "Wireframing & Prototyping", desc: "Visualize the flow and structure of your digital products with detailed mockups." },
      { icon: Wand2, title: "Custom UI Design", desc: "Create visually stunning, user-friendly interfaces that represent your brand." },
      { icon: Fingerprint, title: "Brand Identity Development", desc: "Comprehensive branding solutions, including logo design, color schemes, and typography." },
      { icon: PhoneIcon, title: "Mobile-First Design", desc: "Ensure responsive, optimized designs for all devices." },
      { icon: MousePointerClick, title: "User Experience Optimization", desc: "Design smooth, intuitive interactions that keep users engaged." },
      { icon: PenTool, title: "Logo Design", desc: "Unique, memorable logos that capture your brand's essence." },
    ],
    why: [
      { icon: Sparkles, title: "Creative Expertise", desc: "Combining the best of design and branding for cohesive, memorable digital products." },
      { icon: Target, title: "User-Centric Approach", desc: "Prioritizing user needs and business goals in every project." },
      { icon: Cpu, title: "Cutting-Edge Tools", desc: "Leveraging advanced design tools like Figma and Adobe XD." },
      { icon: Star, title: "Branding Integration", desc: "Ensuring your identity shines through in every digital touchpoint." },
    ],
  },
  {
    key: "resource",
    icon: Users2,
    title: "Dedicated Developer Resource",
    tagline: "Your remote tech team, your rules",
    desc: "Expand your capabilities with our dedicated developers. We provide skilled professionals who work exclusively for you, on your terms, whether monthly or hourly.",
    color: "#ff4d6d",
    highlights: ["Vetted Senior Engineers", "Flexible Hiring", "Zero Overhead", "Direct Management"],
    features: [
      { icon: MessageSquareCode, title: "Expert Developers", desc: "Specialists in technologies like React, Next.js, Node.js, Angular, Python, and more." },
      { icon: SlidersHorizontal, title: "Flexible Models", desc: "Hire developers on a monthly, hourly, or project-based arrangement." },
      { icon: DollarSign, title: "Cost-Effective Solutions", desc: "Avoid recruitment hassles and save on operational costs." },
      { icon: Radio, title: "Direct Communication", desc: "Seamless collaboration with real-time updates." },
      { icon: ScaleIcon, title: "Scalability", desc: "Easily scale your team up or down based on project needs." },
    ],
    why: [
      { icon: CheckCircle2, title: "Vetted Talent Only", desc: "Every developer is rigorously screened for both technical skill and communication." },
      { icon: Zap, title: "No Recruitment Overhead", desc: "Skip the hiring process entirely — get a productive developer within days, not months." },
      { icon: ShieldCheck, title: "Full Transparency", desc: "Time tracking, sprint reports, and direct access to your developers at all times." },
      { icon: Clock, title: "Flexible Contracts", desc: "Scale your dedicated team up or down with zero long-term lock-in." },
    ],
  },
  {
    key: "maintenance",
    icon: Wrench,
    title: "Maintenance & Support",
    tagline: "Ensuring peak performance, always",
    desc: "A website is an evolving entity that needs regular care to stay secure, updated, and optimized. We provide ongoing web maintenance to keep your digital presence flawless and high-performing.",
    color: "#8b5cf6",
    highlights: ["24/7 Monitoring", "Automated Backups", "Security Patches", "Performance Audits"],
    features: [
      { icon: RefreshCcw, title: "Regular Updates", desc: "Implement new features and security patches to keep your website modern." },
      { icon: Bug, title: "Bug Fixes & Performance Optimization", desc: "Ensure your website runs smoothly and loads quickly." },
      { icon: DatabaseBackup, title: "Backup & Recovery", desc: "Protect your website with regular data backups and efficient recovery options." },
      { icon: FileEdit, title: "Content Updates", desc: "Keep your website fresh with updated visuals, text, and features." },
      { icon: ShieldCheck, title: "Security Monitoring", desc: "Safeguard against threats with proactive monitoring and mitigation." },
    ],
    why: [
      { icon: Zap, title: "Proactive Approach", desc: "Fixing issues before they impact users." },
      { icon: Clock, title: "24/7 Support", desc: "Always available to address your concerns." },
      { icon: Target, title: "Customized Plans", desc: "Tailored maintenance packages for your needs." },
      { icon: ShieldCheck, title: "Real-Time Alerts", desc: "Instant notification the moment anything needs attention — day or night." },
    ],
  },
  {
    key: "seo",
    icon: TrendingUp,
    title: "SEO & Digital Marketing",
    tagline: "Elevating your business online",
    desc: "In a competitive online world, a strong presence is key. We offer a complete suite of SEO, digital marketing, and branding services to help your business stand out, reach the right audience, and convert leads into loyal customers.",
    color: "#ff4d6d",
    highlights: ["Technical SEO", "PPC Campaigns", "Social Growth", "Data Analytics"],
    features: [
      { icon: Search, title: "Search Engine Optimization", desc: "Improve your rankings with on-page, off-page, and technical SEO strategies." },
      { icon: Megaphone, title: "Pay-Per-Click Advertising (PPC)", desc: "Drive targeted traffic with optimized ad campaigns on Google and social media." },
      { icon: Share2, title: "Social Media Marketing", desc: "Build your brand and engage audiences across Instagram, LinkedIn, and Facebook." },
      { icon: Newspaper, title: "Content Marketing", desc: "Attract, inform, and convert with high-quality blogs, videos, and more." },
      { icon: Speech, title: "Brand Messaging & Voice", desc: "Define how your brand communicates to connect authentically with your audience." },
      { icon: PaletteIcon2, title: "Logo & Collateral Design", desc: "Create a consistent visual identity for your website, social media, and marketing materials." },
      { icon: ChartBar, title: "App Store / Play Store Optimization (ASO)", desc: "Optimize your app listings to drive downloads and engagement." },
    ],
    why: [
      { icon: Sparkles, title: "Integrated Solutions", desc: "Digital marketing and branding strategies that work together for maximum impact." },
      { icon: Target, title: "Data-Driven Approach", desc: "Using analytics to inform every campaign." },
      { icon: Award, title: "Experienced Team", desc: "A proven track record of helping businesses grow online." },
      { icon: CheckCircle2, title: "Transparent Reporting", desc: "Clear, monthly performance reports so you always know what's working." },
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const globeItems = buildServiceGlobeItems(services);

export default function ServicesPage() {
  return (
    <>
      {/* --- PAGE HERO --- */}
      <div className={s.pageHero}>
        <div className={s.wrapper}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className={s.pageTag}>What We Do</span>
            <h1 className={s.pageTitle}>
              Services That <span className={s.pageTitleCyan}>Scale</span> With You
            </h1>
            <p className={s.pageSubtitle}>
              From concept to launch and beyond — we deliver complete digital solutions for ambitious brands worldwide. Move your mouse into the city — your cursor becomes a car. Follow the GPS and drive into each district to discover what we do.
            </p>
          </motion.div>
        </div>
      </div>

      {/* --- HEX CITY: drive mode — the cursor becomes a car --- */}
      <section className={s.section} style={{ paddingTop: 12 }}>
        <div className={s.wrapper}>
          <DriveCity items={globeItems} />
        </div>
      </section>

      {/* --- EXPLORE THE DETAILS (per service showcase) --- */}
      {services.map((svc, index) => {
        const MainIcon = svc.icon;
        const isAlt = index % 2 === 1;
        return (
          <section
            key={svc.key}
            id={svc.key}
            className={`${p.serviceSection} ${isAlt ? p.serviceSectionAlt : ""}`}
          >
            {/* Ambient Background Glow Blob */}
            <div
              className={p.ambientServiceGlow}
              style={{ background: svc.color }}
            />

            <div className={s.wrapper}>
              {/* --- HERO SHOWCASE BLOCK --- */}
              <motion.div
                className={p.serviceHero}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
              >
                <div
                  className={p.heroBadge}
                  style={{
                    color: svc.color,
                    borderColor: `${svc.color}40`,
                    background: `${svc.color}14`,
                  }}
                >
                  <MainIcon size={18} />
                  <span>{svc.tagline}</span>
                </div>

                <h2 className={p.heroTitle}>
                  Built for{" "}
                  <span
                    style={{
                      color: svc.color,
                      WebkitTextFillColor: svc.color,
                      textShadow: `0 0 30px ${svc.color}40`,
                    }}
                  >
                    {svc.title}
                  </span>
                </h2>

                <div
                  className={p.heroDescCard}
                  style={{ borderColor: `${svc.color}30` }}
                >
                  <p className={p.heroDescText}>{svc.desc}</p>
                  
                  {svc.highlights && (
                    <div className={p.heroMetaRow}>
                      {svc.highlights.map((highlight) => (
                        <span key={highlight} className={p.heroMetaPill}>
                          <Sparkles size={12} style={{ color: svc.color }} />
                          {highlight}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className={p.heroCtaRow}>
                  <LiquidGlassButton href={`/contact?service=${svc.key}`} className={s.btnPrimary}>
                    Start {svc.title} Project <ArrowRight size={16} />
                  </LiquidGlassButton>
                </div>
              </motion.div>

              {/* --- CAPABILITIES & DELIVERABLES GRID --- */}
              <motion.div
                className={p.subSectionHeader}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <span className={p.subSectionTag} style={{ color: svc.color }}>
                  Capabilities & Deliverables
                </span>
                <h3 className={p.subSectionTitle}>Everything We Provide for {svc.title}</h3>
              </motion.div>

              <div className={p.featureGrid}>
                {svc.features.map((feat, i) => {
                  const FIcon = feat.icon;
                  return (
                    <motion.div
                      key={feat.title}
                      className={p.featureCard}
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, margin: "-50px" }}
                      custom={i * 0.05}
                      whileHover={{ y: -6, borderColor: `${svc.color}60` }}
                    >
                      <div
                        className={p.featureCardGlow}
                        style={{ background: svc.color }}
                      />

                      <div>
                        <div
                          className={p.featureIconBox}
                          style={{
                            color: svc.color,
                            background: `${svc.color}16`,
                            borderColor: `${svc.color}30`,
                          }}
                        >
                          <FIcon size={22} />
                        </div>
                        <h4 className={p.featureTitle}>{feat.title}</h4>
                        <p className={p.featureDesc}>{feat.desc}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* --- WHY CHOOSE US GRID --- */}
              <motion.div
                className={p.subSectionHeader}
                style={{ marginTop: 20 }}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <span className={p.subSectionTag} style={{ color: svc.color }}>
                  Why Hex
                </span>
                <h3 className={p.subSectionTitle}>Key Advantages of Partnering With Us</h3>
              </motion.div>

              <div className={p.whyGridV2}>
                {svc.why.map((w, i) => {
                  const WIcon = w.icon;
                  const indexStr = `0${i + 1}`;
                  return (
                    <motion.div
                      key={w.title}
                      className={p.whyCardV2}
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, margin: "-50px" }}
                      custom={i * 0.06}
                      whileHover={{ y: -6, borderColor: `${svc.color}60` }}
                    >
                      <div
                        className={p.whyTopBar}
                        style={{ background: `linear-gradient(90deg, ${svc.color}, transparent)` }}
                      />

                      <div className={p.whyHeaderRow}>
                        <div
                          className={p.whyIconBox}
                          style={{ color: svc.color, background: `${svc.color}16` }}
                        >
                          <WIcon size={20} />
                        </div>
                        <span className={p.whyIndexBadge} style={{ color: svc.color }}>
                          {indexStr}
                        </span>
                      </div>

                      <h4 className={p.whyTitleV2}>{w.title}</h4>
                      <p className={p.whyDescV2}>{w.desc}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      {/* --- CTA SECTION --- */}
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
            <span className={s.sectionTag}>Let&apos;s Build Something Extraordinary</span>
            <h2 className={s.sectionTitle} style={{ marginTop: 16 }}>
              Got a project in mind? <span className={s.cyanText}>Let&apos;s have a chat</span>
            </h2>
            <p className={s.sectionSub} style={{ margin: "16px auto 36px" }}>
              Tell us about your goals and vision. We&apos;ll prepare a customized roadmap and proposal within 24 hours.
            </p>
            <LiquidGlassButton href="/contact" className={s.btnPrimary}>
              Get Started Now <ArrowRight size={16} />
            </LiquidGlassButton>
          </motion.div>
        </div>
      </section>
    </>
  );
}
