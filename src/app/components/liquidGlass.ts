// Displacement map for an SVG <feDisplacementMap> that makes a pill behave like
// a convex glass lens:
//  - the whole surface magnifies slightly (samples are pulled toward the center)
//  - a curved bevel along the rim bends the backdrop hard, so anything crossing
//    the edge visibly curves along it
// Red encodes the x shift and green the y shift, relative to `scale`.
export type GlassMapOptions = {
  /** Width of the curved rim in px. */
  bevel: number;
  /** Extra inward shift at the very rim in px. */
  edge: number;
  /** Center magnification, e.g. 1.15. */
  magnify: number;
  /** Must match the feDisplacementMap `scale` the map is used with. */
  scale: number;
  /** Corner radius in px; defaults to a full pill. */
  radius?: number;
};

// Shared lens optics for every liquid-glass surface on the site.
export const GLASS_OPTICS: GlassMapOptions = { bevel: 16, edge: 14, magnify: 1.12, scale: 64 };

// GLASS_OPTICS is tuned for the ~45px navbar pill. For arbitrary sizes, scale
// the rim bend to the height (a 14px bend on a short button samples the page
// above/below and duplicates the label) and cap the magnification shift on
// wide ones (otherwise the label's ends get pushed out of the lens).
const MAX_MAGNIFY_SHIFT = 6;
export function glassOpticsFor(w: number, h: number, radius: number): GlassMapOptions {
  const shrink = Math.min(1 - 1 / GLASS_OPTICS.magnify, MAX_MAGNIFY_SHIFT / (w / 2));
  return {
    ...GLASS_OPTICS,
    radius,
    bevel: Math.min(GLASS_OPTICS.bevel, h * 0.4),
    edge: Math.min(GLASS_OPTICS.edge, h * 0.2),
    magnify: 1 / (1 - shrink),
  };
}

export function buildGlassMap(width: number, height: number, o: GlassMapOptions): string {
  const w = Math.max(Math.round(width), 1);
  const h = Math.max(Math.round(height), 1);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const halfW = w / 2;
  const halfH = h / 2;
  const radius = Math.min(o.radius ?? Infinity, halfW, halfH);
  const shrink = 1 - 1 / o.magnify;
  const encode = (px: number) => Math.max(0, Math.min(255, 128 + (px / o.scale) * 255));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - halfW;
      const py = y + 0.5 - halfH;
      const qx = Math.abs(px) - (halfW - radius);
      const qy = Math.abs(py) - (halfH - radius);

      // Signed distance to the rounded-rect edge (positive = inside).
      const depth = -(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius);

      let dx = 0;
      let dy = 0;
      if (depth > 0) {
        dx = -px * shrink;
        dy = -py * shrink;

        if (depth < o.bevel) {
          let nx = 0;
          let ny = 0;
          if (qx > 0 && qy > 0) {
            const len = Math.hypot(qx, qy) || 1;
            nx = (qx / len) * Math.sign(px);
            ny = (qy / len) * Math.sign(py);
          } else if (qx > qy) {
            nx = Math.sign(px);
          } else {
            ny = Math.sign(py);
          }
          // Circular bevel profile: flat inside, steepest right at the rim.
          const t = 1 - depth / o.bevel;
          const bend = (1 - Math.sqrt(1 - t * t)) * o.edge;
          dx -= nx * bend;
          dy -= ny * bend;
        }
      }

      const i = (y * w + x) * 4;
      img.data[i] = encode(dx);
      img.data[i + 1] = encode(dy);
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

// Only Chromium renders SVG filters inside backdrop-filter; Safari/Firefox get the CSS-only glass.
export function supportsBackdropRefraction(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Chrome|Chromium|Edg\//.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent);
}
