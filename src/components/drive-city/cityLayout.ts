/**
 * HEX City — static layout + road graph for the Drive Mode map.
 *
 * Coordinate space: 1600 × 900 (SVG viewBox). The road network is a graph of
 * straight segments; the car only ever moves along it.
 */

export const W = 1600;
export const H = 900;
export const ROAD = 34; // road width

export type Pt = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

/* ---------- road grid ---------- */
export const XS = [150, 500, 820, 1150, 1450];
export const YS = [150, 450, 750];
export const AVENUE = 450;

/* ---------- districts (one per service) ---------- */
export type DistrictDef = {
  key: string;      // service key (matches the section id on the page)
  name: string;
  block: Rect;
  plaza: Pt;        // landmark plaza the car drives into
  access: Pt;       // where the access road meets the avenue
  landmark: "tower" | "gallery" | "skyscraper" | "garage" | "warehouse" | "marina";
};

const blockRect = (x0: number, x1: number, y0: number, y1: number): Rect => ({
  x: x0 + ROAD / 2 + 6,
  y: y0 + ROAD / 2 + 6,
  w: x1 - x0 - ROAD - 12,
  h: y1 - y0 - ROAD - 12,
});

export const DISTRICTS: DistrictDef[] = [
  { key: "web", name: "Web District", block: blockRect(150, 500, 150, 450), plaza: { x: 325, y: 290 }, access: { x: 325, y: AVENUE }, landmark: "tower" },
  { key: "maintenance", name: "Support Station", block: blockRect(150, 500, 450, 750), plaza: { x: 325, y: 610 }, access: { x: 325, y: AVENUE }, landmark: "garage" },
  { key: "uiux", name: "Design Quarter", block: blockRect(820, 1150, 150, 450), plaza: { x: 985, y: 290 }, access: { x: 985, y: AVENUE }, landmark: "gallery" },
  { key: "resource", name: "Dev Docks", block: blockRect(820, 1150, 450, 750), plaza: { x: 985, y: 610 }, access: { x: 985, y: AVENUE }, landmark: "warehouse" },
  { key: "seo", name: "Growth Heights", block: blockRect(1150, 1450, 150, 450), plaza: { x: 1300, y: 290 }, access: { x: 1300, y: AVENUE }, landmark: "skyscraper" },
  { key: "mobile", name: "App Harbor", block: blockRect(1150, 1450, 450, 750), plaza: { x: 1300, y: 610 }, access: { x: 1300, y: AVENUE }, landmark: "marina" },
];

export const HQ: Pt = { x: 500, y: AVENUE };

/* ---------- river (winds between x≈540 and x≈780) ---------- */
export const RIVER_PATH =
  "M660 -30 C 560 110, 770 220, 665 330 S 560 560, 690 650 S 770 830, 650 940";
export const BRIDGES = YS.map((y) => ({ x: 528, y, w: 264 }));

/* ---------- lake (App Harbor marina) ---------- */
export const LAKE_PATH =
  "M1470 640 C 1520 600, 1640 610, 1650 700 L 1650 950 L 1430 950 C 1420 880, 1470 840, 1462 780 C 1455 720, 1440 680, 1470 640 Z";

/* ---------- road graph ---------- */
export type Graph = { nodes: Pt[]; edges: [number, number][] };

export function buildGraph(): Graph {
  const nodes: Pt[] = [];
  const idx = (p: Pt) => {
    const i = nodes.findIndex((n) => n.x === p.x && n.y === p.y);
    if (i !== -1) return i;
    nodes.push(p);
    return nodes.length - 1;
  };
  const edges: [number, number][] = [];
  const link = (a: Pt, b: Pt) => edges.push([idx(a), idx(b)]);

  // horizontal roads (the avenue also gets the district access points)
  for (const y of YS) {
    const xs = [...XS, ...(y === AVENUE ? DISTRICTS.map((d) => d.access.x) : [])]
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) link({ x: xs[i], y }, { x: xs[i + 1], y });
  }
  // vertical streets
  for (const x of XS) for (let i = 0; i < YS.length - 1; i++) link({ x, y: YS[i] }, { x, y: YS[i + 1] });
  // district access roads into each plaza
  for (const d of DISTRICTS) link(d.access, d.plaza);

  return { nodes, edges };
}

/* ---------- geometry helpers ---------- */
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** Closest point on the network to p, with the edge it lies on. */
export function snap(g: Graph, p: Pt) {
  let best = { pt: g.nodes[0], edge: 0, d: Infinity };
  g.edges.forEach(([a, b], ei) => {
    const A = g.nodes[a];
    const B = g.nodes[b];
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.y - A.y) * dy) / len2));
    const q = { x: A.x + dx * t, y: A.y + dy * t };
    const d = dist(p, q);
    if (d < best.d) best = { pt: q, edge: ei, d };
  });
  return best;
}

/**
 * Shortest route along the roads from point `from` (on edge fe) to point `to`
 * (on edge te). Returns the polyline including both endpoints.
 */
export function route(g: Graph, from: Pt, fe: number, to: Pt, te: number): Pt[] {
  if (fe === te) return [from, to];
  const n = g.nodes.length;
  const S = n;      // temp node: start
  const T = n + 1;  // temp node: target
  const pts = [...g.nodes, from, to];
  const adj: [number, number][][] = Array.from({ length: n + 2 }, () => []);
  const add = (a: number, b: number) => {
    const w = dist(pts[a], pts[b]);
    adj[a].push([b, w]);
    adj[b].push([a, w]);
  };
  g.edges.forEach(([a, b], ei) => {
    if (ei !== fe && ei !== te) add(a, b);
  });
  const [fa, fb] = g.edges[fe];
  add(S, fa);
  add(S, fb);
  const [ta, tb] = g.edges[te];
  add(T, ta);
  add(T, tb);

  const D = new Array(n + 2).fill(Infinity);
  const prev = new Array(n + 2).fill(-1);
  const done = new Array(n + 2).fill(false);
  D[S] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n + 2; i++) if (!done[i] && (u === -1 || D[i] < D[u])) u = i;
    if (u === -1 || D[u] === Infinity || u === T) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (D[u] + w < D[v]) { D[v] = D[u] + w; prev[v] = u; }
  }
  const out: Pt[] = [];
  for (let v = T; v !== -1; v = prev[v]) out.unshift(pts[v]);
  return out.length ? out : [from, to];
}

export const pathLength = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);

/* ---------- scenery (deterministic, so SSR and client match) ---------- */
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

export const ROOFS = ["#e76f51", "#f4a261", "#8ab6d6", "#9b8ec9", "#e9c46a", "#c97b84", "#7fb7a4", "#b08968"];

export type House = { x: number; y: number; w: number; h: number; roof: string; vertical: boolean; pool: boolean };
export type Tree = { x: number; y: number; r: number };

/** Houses in neat rows around a district block, leaving the plaza + access road clear. */
export function houses(d: DistrictDef, seed: number): { houses: House[]; trees: Tree[] } {
  const r = rng(seed);
  const out: House[] = [];
  const trees: Tree[] = [];
  const { block: b, plaza } = d;
  const stepX = 46;
  const stepY = 44;
  for (let y = b.y + 6; y + 30 < b.y + b.h; y += stepY) {
    for (let x = b.x + 6; x + 34 < b.x + b.w; x += stepX) {
      const cx = x + 17;
      const cy = y + 15;
      if (Math.abs(cx - plaza.x) < 34 && ((plaza.y < AVENUE && cy > plaza.y) || (plaza.y > AVENUE && cy < plaza.y))) continue; // access road
      if (Math.hypot(cx - plaza.x, cy - plaza.y) < 78) continue; // plaza
      const roll = r();
      if (roll < 0.16) {
        trees.push({ x: cx + (r() - 0.5) * 10, y: cy + (r() - 0.5) * 10, r: 9 + r() * 6 });
        continue;
      }
      const vertical = r() < 0.4;
      out.push({
        x,
        y,
        w: vertical ? 26 : 34,
        h: vertical ? 32 : 26,
        roof: ROOFS[Math.floor(r() * ROOFS.length)],
        vertical,
        pool: r() < 0.12,
      });
    }
  }
  return { houses: out, trees };
}

/** Forest fill for the city's outer edge and river parks. */
export function forest(seed: number, area: Rect, count: number, avoid?: (p: Pt) => boolean): Tree[] {
  const r = rng(seed);
  const out: Tree[] = [];
  for (let i = 0; i < count * 3 && out.length < count; i++) {
    const p = { x: area.x + r() * area.w, y: area.y + r() * area.h };
    if (avoid?.(p)) continue;
    out.push({ ...p, r: 8 + r() * 9 });
  }
  return out;
}

/** Approximate river centre-line x at a given y (for keeping trees out of the water). */
export function riverX(y: number) {
  const pts: [number, number][] = [[-30, 660], [110, 640], [220, 700], [330, 665], [450, 610], [560, 640], [650, 690], [830, 700], [940, 650]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [y0, x0] = pts[i];
    const [y1, x1] = pts[i + 1];
    if (y >= y0 && y <= y1) return x0 + ((y - y0) / (y1 - y0)) * (x1 - x0);
  }
  return 660;
}
