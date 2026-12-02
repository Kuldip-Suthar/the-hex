export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  cat: "Web" | "Mobile" | "Web3" | "Enterprise" | "Design";
  tag: string;
  tagColor: string;
  desc: string;
  tech: string[];
  outcome: string;
  color: string;
  image: string;
  /** Full-page design exports (1440px wide), shown scrolling in the Hex Projects window */
  pages?: { src: string; h: number; label?: string }[];
  featured?: boolean;
  contributions?: string[];
  clientQuote?: {
    text: string;
    author: string;
    role: string;
  };
}

const PRIMARY_COLOR = "#8b5cf6";

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "wds",
    title: "WDS",
    subtitle: "Powering Innovation with Advanced Tech Solutions",
    cat: "Web",
    tag: "Tech & Cloud",
    tagColor: PRIMARY_COLOR,
    color: PRIMARY_COLOR,
    image: "/images/projects/wds-cover.webp",
    pages: [{ src: "/images/projects/wds-full.webp", h: 4663 }],
    featured: true,
    desc: "A dark, tech-forward website for a software company specialising in backend development, AI integration and serverless architecture — with a wireframe 3D hero, client-rating proof and clear service entry points.",
    tech: ["Next.js", "React", "Three.js", "UI/UX Design"],
    outcome: "A premium brand presence for an AI & cloud services company",
    contributions: [
      "Brand-led dark UI with coral gradient accents",
      "Animated wireframe 3D hero visual",
      "Service highlights for AI Integration and Cloud Services",
      "Responsive build across desktop and mobile",
    ],
  },
  {
    id: "instaglam",
    title: "Instaglam.ai",
    subtitle: "Studio-Quality AI Photos Without Leaving Home",
    cat: "Web",
    tag: "AI SaaS",
    tagColor: PRIMARY_COLOR,
    color: PRIMARY_COLOR,
    image: "/images/projects/instaglam-cover.webp",
    pages: [{ src: "/images/projects/instaglam-full.webp", h: 6369 }],
    featured: true,
    desc: "Landing page for an AI photo app that turns selfies into studio-quality portraits. Built around a bold headline, social proof and a single clear call to action, with reviews, comparison, pricing and FAQ sections.",
    tech: ["Next.js", "React", "Tailwind CSS", "UI/UX Design"],
    outcome: "A conversion-focused landing page for an AI photo product",
    contributions: [
      "Conversion-focused hero and CTA flow",
      "Reviews, comparison, pricing and FAQ sections",
      "Login and sign-up entry points",
      "Dark purple visual identity with grid motif",
    ],
  },
  {
    id: "red-dot-logics",
    title: "Red Dot Logics",
    subtitle: "Indoor & Outdoor LED Display Solutions",
    cat: "Web",
    tag: "Hardware & LED",
    tagColor: PRIMARY_COLOR,
    color: PRIMARY_COLOR,
    image: "/images/projects/red-dot-logics-cover.webp",
    pages: [{ src: "/images/projects/red-dot-logics-full.webp", h: 6132 }],
    featured: true,
    desc: "Product website for an LED display manufacturer showcasing the RDL iA/OA series for stages, launches, weddings, exhibitions and XR production — with a product slider, shop, visual builder and support hub.",
    tech: ["Next.js", "React", "E-commerce", "UI/UX Design"],
    outcome: "A product showcase and shop for an LED display brand",
    contributions: [
      "Full-bleed product hero slider",
      "Software, Visual Builder and Gallery sections",
      "Shop and LED Wall product menus",
      "Support & FAQ hub with downloads",
    ],
  },
  {
    id: "astron",
    title: "Astron Group",
    subtitle: "Strength in Purity — Zircohind by Astron",
    cat: "Enterprise",
    tag: "Manufacturing",
    tagColor: PRIMARY_COLOR,
    color: PRIMARY_COLOR,
    image: "/images/projects/astron-cover.webp",
    pages: [{ src: "/images/projects/astron-full.webp", h: 6740 }],
    featured: true,
    desc: "Corporate website for Astron, a zirconium solutions manufacturer since 1998. Visitors can search products across ceramic, glass, chemical and energy categories, browse the catalogue and explore export capabilities.",
    tech: ["Next.js", "React", "Search", "UI/UX Design"],
    outcome: "A corporate site and product catalogue for a zirconium manufacturer",
    contributions: [
      "Glass-style navigation over a full-width hero",
      "Product search across industry categories",
      "Key stats strip (years, clients, products)",
      "About, Export and Catalogue sections",
    ],
  },
  {
    id: "hm-productions",
    title: "HM Productions",
    subtitle: "Crafting Musical Dreams, One Note at a Time",
    cat: "Design",
    tag: "Music Studio",
    tagColor: PRIMARY_COLOR,
    color: PRIMARY_COLOR,
    image: "/images/projects/hm-productions-cover.webp",
    pages: [{ src: "/images/projects/hm-productions-full.webp", h: 5723 }],
    desc: "A moody, monochrome website design for a music production studio specialising in electronic, Gujarati folk and hip-hop. Sound-wave motifs and studio photography set the tone, with a book-a-call flow up front.",
    tech: ["Figma", "UI/UX Design", "Branding"],
    outcome: "A cinematic web design for a music production studio",
    contributions: [
      "Monochrome visual direction with sound-wave accents",
      "Book-a-call conversion flow",
      "About and studio story sections",
      "Typography-led layout",
    ],
  },
  {
    id: "smm-quality",
    title: "SMM Quality",
    subtitle: "Boost Your Social Media Presence with Ease",
    cat: "Web",
    tag: "Social Media SaaS",
    tagColor: PRIMARY_COLOR,
    color: PRIMARY_COLOR,
    image: "/images/projects/smm-quality-cover.webp",
    pages: [{ src: "/images/projects/smm-quality-full.webp", h: 5675, label: "Design A" }, { src: "/images/projects/smm-quality-2-full.webp", h: 5659, label: "Design B" }],
    desc: "Website and dashboard entry for a social media marketing panel offering followers, likes and comments across YouTube, Instagram, Facebook and X — with a 3D device hero, sign-in flow and public API page.",
    tech: ["React", "Node.js", "REST API", "UI/UX Design"],
    outcome: "A launch site and sign-in flow for an SMM platform",
    contributions: [
      "3D device hero with floating social platform badges",
      "Sign-up and login flows",
      "API and privacy policy pages",
      "Blue-to-purple gradient brand system",
    ],
  },
];

