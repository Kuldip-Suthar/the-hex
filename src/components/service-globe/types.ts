import type { LucideIcon } from "lucide-react";

export type ServiceGlobeFeature = {
  icon: LucideIcon;
  title: string;
  desc: string;
};

export type ServiceGlobeItem = {
  key: string;
  icon: LucideIcon;
  title: string;
  tagline: string;
  desc: string;
  color: string;
  features: ServiceGlobeFeature[];
};
