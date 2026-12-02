export interface CoreValue {
  id: string;
  num: string;
  title: string;
  desc: string;
  icon: string;
}

export interface TechSkill {
  name: string;
  category: string;
  percent: number;
}

export const companyStats = [
  { val: "Idea to Launch", label: "End-to-end product delivery", icon: "Rocket" },
  { val: "Client-First", label: "Built around your goals", icon: "Award" },
  { val: "Quality Assured", label: "Tested, secure & reliable", icon: "ShieldCheck" },
  { val: "Worldwide Reach", label: "Serving brands everywhere", icon: "Globe" },
];

export const coreValues: CoreValue[] = [
  {
    id: "innovation",
    num: "01",
    title: "Pioneering Innovation",
    desc: "At our core, we champion innovation as the heartbeat of our company. We merge cutting-edge technology with forward-thinking strategies, striving for excellence in every solution we craft.",
    icon: "Sparkles",
  },
  {
    id: "collaboration",
    num: "02",
    title: "Synergistic Collaboration",
    desc: "Our success thrives on the power of collaboration. We foster an environment where diverse talents converge, sparking collective brilliance that propels us forward as a unified force.",
    icon: "Users",
  },
  {
    id: "quality",
    num: "03",
    title: "Uncompromising Quality",
    desc: "Quality is the cornerstone of our work. With an unwavering commitment to precision, we meticulously craft products and services that exceed industry standards.",
    icon: "CheckCircle2",
  },
  {
    id: "adaptability",
    num: "04",
    title: "Agile Adaptability",
    desc: "Adaptability is woven into our DNA. In a dynamic tech landscape, we thrive on agility, embracing change as an opportunity to evolve and innovate swiftly.",
    icon: "Zap",
  },
];

export const techSkills: TechSkill[] = [
  { name: "Full-Stack & Cloud Engineering", category: "Web & SaaS", percent: 98 },
  { name: "Mobile App Development (iOS & Android)", category: "Mobile Apps", percent: 96 },
  { name: "Generative AI & Neural Automation", category: "AI & ML", percent: 94 },
  { name: "UI / UX Interface Architecture", category: "Design System", percent: 98 },
  { name: "Web3 & Blockchain Infrastructure", category: "Web3", percent: 90 },
  { name: "Enterprise DevOps & Security", category: "Infrastructure", percent: 92 },
];


export const missionVision = {
  mission:
    "Set up with the mission of making enterprise-grade digital solutions accessible for businesses globally, easily and affordably. We craft transformative digital products that deliver measurable revenue impact and operational scaling.",
  vision:
    "Aspiring to leverage deep technical domain mastery to build next-generation Web, Mobile, AI, and Cloud architectures that load ultra-fast, scale infinitely, and define industry benchmarks.",
};
