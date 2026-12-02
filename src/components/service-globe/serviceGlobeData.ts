import type { ServiceGlobeItem } from "./types";

/**
 * Derives the condensed globe content (title/tagline/desc/color/icon + up
 * to 4 feature bullets for the popup) from the full `services` array owned
 * by src/app/services/page.tsx, so there is one source of truth for the
 * copy and nothing drifts out of sync between the globe and the
 * supplementary details section below it.
 */
export function buildServiceGlobeItems<
  T extends {
    key: string;
    icon: ServiceGlobeItem["icon"];
    title: string;
    tagline: string;
    desc: string;
    color: string;
    features: { icon: ServiceGlobeItem["icon"]; title: string; desc: string }[];
  }
>(services: T[]): ServiceGlobeItem[] {
  return services.map((svc) => ({
    key: svc.key,
    icon: svc.icon,
    title: svc.title,
    tagline: svc.tagline,
    desc: svc.desc,
    color: svc.color,
    features: svc.features.slice(0, 4),
  }));
}
