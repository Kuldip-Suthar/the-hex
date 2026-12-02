import type { LucideIcon } from "lucide-react";
import { Rocket, Smartphone, Globe, TrendingUp } from "lucide-react";

/**
 * "Choose Your Mission" — the project starter on the homepage.
 * `service` must match an option in the Contact page's service dropdown so
 * accepting a mission can pre-fill the form (/contact?mission=<id>).
 */
export type Mission = {
  id: string;
  codename: string;
  title: string;
  icon: LucideIcon;
  service: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  timeline: string;
  reward: string;
  brief: string;
  objectives: string[];
  /** Starter message dropped into the contact form */
  message: string;
};

export const missions: Mission[] = [
  {
    id: "launch-startup",
    codename: "Operation Launchpad",
    title: "Launch a Startup",
    icon: Rocket,
    service: "Web Development",
    difficulty: 4,
    timeline: "6–10 weeks",
    reward: "Market-ready MVP",
    brief: "You have the idea. We turn it into a real product people can use — designed, built and shipped.",
    objectives: ["Validate the idea & plan the MVP", "Design the product experience", "Build & test the MVP", "Launch and onboard first users"],
    message: "Hi HEX! I'm launching a startup and need help taking the idea to a market-ready MVP.",
  },
  {
    id: "build-app",
    codename: "Pocket Protocol",
    title: "Build a Mobile App",
    icon: Smartphone,
    service: "Mobile App Development",
    difficulty: 4,
    timeline: "8–12 weeks",
    reward: "App live on iOS & Android",
    brief: "Put your business in your customers' pockets with a fast, polished app on both stores.",
    objectives: ["Map features & user journeys", "Design the app UI", "Develop for iOS & Android", "Publish to the App Store & Google Play"],
    message: "Hi HEX! I'd like to build a mobile app for iOS and Android.",
  },
  {
    id: "new-website",
    codename: "Operation Front Door",
    title: "Launch a Website",
    icon: Globe,
    service: "Web Development",
    difficulty: 2,
    timeline: "2–4 weeks",
    reward: "Fast, beautiful website",
    brief: "A website that looks premium, loads fast and turns visitors into enquiries.",
    objectives: ["Plan pages & content", "Design a custom look", "Build fast & responsive", "Go live with SEO basics"],
    message: "Hi HEX! I need a new website for my business.",
  },
  {
    id: "grow-brand",
    codename: "Signal Boost",
    title: "Grow My Brand",
    icon: TrendingUp,
    service: "SEO & Digital Marketing",
    difficulty: 3,
    timeline: "Ongoing",
    reward: "More traffic & leads",
    brief: "Get found, get noticed, get chosen — SEO and marketing that keeps leads coming in.",
    objectives: ["Audit your current presence", "Fix SEO & content gaps", "Launch campaigns", "Track results & scale what works"],
    message: "Hi HEX! I want to grow my brand online and get more leads.",
  },
];

export const getMission = (id: string | null | undefined) => missions.find((m) => m.id === id);
